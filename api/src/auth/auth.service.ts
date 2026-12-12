import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { DataSource, IsNull, Repository } from 'typeorm';
import { MailProducer } from '../mail/mail.producer';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UpdateProfileDTO } from '../users/dto/update-profile.dto';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { ForgotPasswordDTO } from './dto/forgot-password.dto';
import { ResendVerifyDTO } from './dto/resend-verify.dto';
import { ResetPasswordDTO } from './dto/reset-password.dto';
import { VerifyRegDTO } from './dto/verifyReg.dto';
import { EmailVerificationChallenge, VerificationPurpose } from './entities/email-verification-challenge.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { generateVerificationCode, hashVerificationCode, matchesVerificationCode } from './utils/verification-code';
import { ResendCooldownException } from './verification.errors';

@Injectable()
export class AuthService {
    constructor(
        private configService: ConfigService,
        private userService: UsersService,
        private jwtService: JwtService,
        @InjectRepository(RefreshToken)
        private refreshTokenRepo: Repository<RefreshToken>,
        private dataSource: DataSource,
        private mailProducer:MailProducer
    ){}

    private generateRefreshToken():string{
        return randomBytes(64).toString('base64url')
    }

    private hashRefreshToken(token: string): string {
        return createHash('sha256')
            .update(token)
            .digest('hex')
    } 

    private async revokeFamilyToken(familyId:string):Promise<void>{
        await this.refreshTokenRepo.update(familyId,{
            revokedAt: new Date()
        })
    }

    private async createTokenPair(user: User){
        const accessToken = this.jwtService.sign({
            sub: user.id,
            email: user.email
        })

        const refreshToken = this.generateRefreshToken()
        const tokenHash = this.hashRefreshToken(refreshToken)
        const familyId = randomUUID()

        const expiresAt = new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000
        )

        const familyExpiresAt = new Date(
            Date.now() + 90 * 24 * 60 * 60 * 1000
        )

        await this.refreshTokenRepo.save(this.refreshTokenRepo.create({
            userId:user.id,
            tokenHash,
            familyId,
            expiresAt,
            familyExpiresAt
        }))

        return {
            accessToken,refreshToken
        }

    }

    private async createRotatedTokenPair(user:User, familyId:string, familyExpiresAt: Date){
        const accessToken = this.jwtService.sign({
            sub: user.id,
            email: user.email
        })

        const refreshToken = this.generateRefreshToken()
        const tokenHash = this.hashRefreshToken(refreshToken)

        const expiresAt = new Date( Date.now() + 30 * 24 * 60 * 60 * 1000)

        await this.refreshTokenRepo.save(
            this.refreshTokenRepo.create({userId:user.id,tokenHash,expiresAt,familyExpiresAt,familyId})
        )

        return {
            accessToken,
            refreshToken,
            user
        }

    }

    async refresh(refreshToken: string){
        const tokenHash = this.hashRefreshToken(refreshToken)

        const storedToken = await this.refreshTokenRepo.findOneBy({tokenHash})

        if(!storedToken) throw new UnauthorizedException('Invalid Refresh Token')

        if(storedToken.revokedAt){
            await this.revokeFamilyToken(storedToken.familyId)
            throw new UnauthorizedException('Refresh Token reuse detected')
        }

        if(storedToken.usedAt){
            await this.revokeFamilyToken(storedToken.familyId)
            throw new UnauthorizedException('Refresh token reuse detected')
        }

        if(storedToken.expiresAt < new Date()){
            throw new UnauthorizedException('Refresh token expired')
        }

        if(storedToken.familyExpiresAt < new Date()){
            await this.revokeFamilyToken(storedToken.familyId)
            throw new UnauthorizedException('Session expired')
        }

        storedToken.usedAt = new Date()
        await this.refreshTokenRepo.save(storedToken)
        
        const user = await this.userService.findOne(storedToken.userId)
     
        if(!user){
            throw new UnauthorizedException()
        }
        return this.createRotatedTokenPair(user,storedToken.familyId, storedToken.familyExpiresAt)
    }


    async issueChallenge(
        userId:string,
        purpose: VerificationPurpose,
        targetEmail?: string
    ){
        const RESEND_COOLDOWN_MS =30 * 1000;

        const challengeId = randomUUID()
        const code = generateVerificationCode();
        
        const secret = this.configService.getOrThrow<string>('EMAIL_SECRET')
        const expiresAt = new Date(Date.now()+ 10 * 60 * 1000)

        const normalizedTarget = targetEmail?targetEmail.trim().toLowerCase():null

        const result = await this.dataSource.transaction(async(manager) => {
            const userRepo = manager.getRepository(User)
            const challengeRepo = manager.getRepository(EmailVerificationChallenge)

            const user = await userRepo
                    .createQueryBuilder('u')
                    .setLock('pessimistic_write')
                    .where('u.id = :userId', {userId})
                    .getOne()
            if(!user) throw new NotFoundException('user not found')
            
            const last = await challengeRepo.findOne({
                where: {userId,purpose},
                order: {createdAt: 'DESC'}
            })
            if(last){
                const elapsed = Date.now() - last.createdAt.getTime()
                if(elapsed < RESEND_COOLDOWN_MS){
                    throw new ResendCooldownException(
                        Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000)
                    );
                }
            }

            if(purpose === VerificationPurpose.REGISTRATION && user.isEmailVerified){
                throw new BadRequestException('This account is already verified')  
            }

            if(purpose === VerificationPurpose.EMAIL_CHANGE && (
                !normalizedTarget || normalizedTarget === user.email.toLowerCase()
            )) throw new BadRequestException('Provide a different email address')

            if(purpose === VerificationPurpose.PASSWORD_RESET && !user.email){
                throw new BadRequestException('Password reset is unavailable')
            }

            if(purpose === VerificationPurpose.EMAIL_CHANGE && targetEmail){
                user.pendingEmail = normalizedTarget
                await userRepo.save(user)
            }

            await challengeRepo
                .createQueryBuilder()
                .update(EmailVerificationChallenge)
                .set({consumedAt: new Date()})
                .where('userId = :userId', {userId})
                .andWhere('purpose = :purpose', {purpose})
                .andWhere('consumedAt IS NULL')
                .execute()

            await challengeRepo.save(
                challengeRepo.create({
                    id: challengeId,
                    userId,
                    purpose,
                    targetEmail: purpose === VerificationPurpose.EMAIL_CHANGE ?
                    normalizedTarget: user.email,
                    codeHash: hashVerificationCode(userId,challengeId,code,secret),
                    attempts:0,
                    expiresAt,
                    consumedAt: null
                })
            )

            return {
                email: purpose === VerificationPurpose.EMAIL_CHANGE ?
                normalizedTarget! : user.email,
                code,
                challengeId,
                name: user.name
            }
        })


        await this.mailProducer.sendVerificationCode(result.email,result.name,result.code,
            purpose
        )

        return {
            email:result.email
        }

    }

    async verifyChallenge(userId:string, purpose:VerificationPurpose, submittedCode:string){
        if(purpose === VerificationPurpose.PASSWORD_RESET) throw new BadRequestException(
            'Use the password-reset verification flow'
        )
        const secret = this.configService.getOrThrow<string>('EMAIL_SECRET')
        const result = await this.dataSource.transaction(async(manager) => {
            const userRepo = manager.getRepository(User)
            const challengeRepo = manager.getRepository(EmailVerificationChallenge)

            const user = await userRepo   
                .createQueryBuilder('u')
                .setLock('pessimistic_write')
                .where('u.id = :userId', {userId})
                .getOne();
            
            if(!user) return {ok: false as const}

            if(purpose === VerificationPurpose.REGISTRATION && user.isEmailVerified){
                return { ok: false as const}
            }

            const challenge = await challengeRepo
                        .createQueryBuilder('c')
                        .setLock('pessimistic_write')
                        .where('c.userId = :userId', {userId})
                        .andWhere('c.purpose = :purpose', {purpose})
                        .andWhere('c.consumedAt IS NULL')
                        .orderBy('c.createdAt', 'DESC')
                        .getOne();
            if(!challenge || challenge.expiresAt.getTime() < Date.now() || 
                challenge.attempts >= 5
            ) return {ok:false as const}

            const submittedHash = hashVerificationCode(userId,challenge.id,
                submittedCode,secret
            )
            const matches = matchesVerificationCode(submittedHash,challenge.codeHash)

            if(!matches){
                challenge.attempts += 1

                if(challenge.attempts > 5){
                    challenge.consumedAt = new Date()
                }
                await challengeRepo.save(challenge)
                return {ok:false as const}
            }

            if(purpose === VerificationPurpose.EMAIL_CHANGE && (
                !challenge.targetEmail 
                || !user.pendingEmail 
                || user.pendingEmail !== challenge.targetEmail
            )) return {ok: false as const}

            challenge.consumedAt = new Date()

            if(purpose ===VerificationPurpose.REGISTRATION){
                user.isEmailVerified = true
               
            }else if(purpose ===  VerificationPurpose.EMAIL_CHANGE){
                user.email = challenge.targetEmail!
                user.pendingEmail = null;
            }

            await challengeRepo.save(challenge)
            await userRepo.save(user)

            return {ok: true as const}

        })

        if(!result.ok){
            throw new BadRequestException('Invalid or expired verification code')
        }
    }


    async validateUser(email:string, pass:string){
        const user = await this.userService.findOneByEmail(email)
        if(!user) throw new NotFoundException('Invalid Credentials')
        const passwordMatched = await bcrypt.compare(pass, user.password)
        if(!passwordMatched) throw new UnauthorizedException('Invalid Credentials')
        
        const {password, ...result} = user
        return result
    }

    async login(user:User){
        const tokens = await this.createTokenPair(user)
        return {user,...tokens}
    }

    async register(dto:CreateUserDto){
        const savedUser = await this.userService.create(dto)
        try {
            return await this.issueChallenge(savedUser.id,
                VerificationPurpose.REGISTRATION)
        } catch (err) {
            throw err
        }
    }

    async resendVerify(dto:ResendVerifyDTO){
        const email = dto.email.trim().toLowerCase()
        const user = await this.userService.findOneByEmail(email)

        if(!user) throw new BadRequestException('An activation email has been sent, if this account was registered')
        
            try {
                await this.issueChallenge(user.id, VerificationPurpose.REGISTRATION)
                return { message: 'If the account exists, a new code has been sent.' };
            } catch (err) {
                throw err
            }
    }

    async verifyReg(dto:VerifyRegDTO){
        const email = dto.email.trim().toLowerCase()
        const user = await this.userService.findOneByEmail(email)
        if(!user) throw new BadRequestException('Invalid or expired verification code')

        try {
            await this.verifyChallenge(user.id,VerificationPurpose.REGISTRATION,dto.code)
            return {
                msg: "Email verified successfully"
            }
        } catch (err) {
            throw err
        }
    }


    async requestEmailChange(userId:string, email:string){
        const normalizedEmail = email.trim().toLowerCase();
        const user = await this.userService.findOneByEmail(email)
        if(user && user.id !== userId){
            throw new ConflictException('Email is already in use')
        }

        return this.issueChallenge(
            userId,
            VerificationPurpose.EMAIL_CHANGE,
            normalizedEmail
        )
    }

    async verifyEmailChange(userId:string, code:string){
        await this.verifyChallenge(userId, VerificationPurpose.EMAIL_CHANGE, code)
        return this.getProfile(userId)
    }

 


    async forgotPassword(dto:ForgotPasswordDTO){
        const email = dto.email.trim().toLowerCase()

        const user = await this.userService.findOneByEmail(email)

        if(!user) return {msg:"If an account exists, an email has been sent"}

        try {
            return this.issueChallenge(user.id, VerificationPurpose.PASSWORD_RESET)
        } catch (err) {
            throw err
        }
    }

    async resetPassword(dto:ResetPasswordDTO){
        const secret = this.configService.getOrThrow<string>('EMAIL_SECRET')
        const email = dto.email.trim().toLowerCase()
        const passHash = await bcrypt.hash(dto.newPassword,12)

        const result = await this.dataSource.transaction(async(manager) => {
            const userRepo = manager.getRepository(User)
            const challengeRepo = manager.getRepository(EmailVerificationChallenge)
            const refreshTokenRepo = manager.getRepository(RefreshToken)

            const user = await userRepo
                        .createQueryBuilder('u')
                        .setLock('pessimistic_write')
                        .where('u.email = :email', {email})
                        .getOne();
        
            if(!user) return {ok: false as const}

            const challenge = await challengeRepo
                    .createQueryBuilder('c')
                    .setLock('pessimistic_write')
                    .where('c.userId = :userId', {userId:user.id})
                    .andWhere('c.purpose = :purpose', {purpose:VerificationPurpose.PASSWORD_RESET})
                    .andWhere('c.consumedAt IS NULL')
                    .orderBy('c.createdAt', 'DESC')
                    .getOne()
            
  
            if(!challenge || challenge.expiresAt.getTime() <= Date.now()
            || challenge.attempts > 5) return {ok:false as const}
        
            const submittedHash = hashVerificationCode(user.id, challenge.id,dto.code,secret)

            if(!matchesVerificationCode(submittedHash,challenge.codeHash)){
                challenge.attempts += 1

                if(challenge.attempts > 5){
                    challenge.consumedAt = new Date()
                    
                }

                await challengeRepo.save(challenge)
                return {ok:false as const}
            }

            challenge.consumedAt = new Date()
            user.password = passHash;
            await challengeRepo.save(challenge)
            await userRepo.save(user)

            await refreshTokenRepo.update({userId: user.id,
                revokedAt: IsNull()}, {revokedAt: new Date()})


            return {ok:true as const}

        })
        if(!result.ok) throw new BadRequestException('Invalid or expired password request code')
        
        return {msg: 'Password reset successful'}
    }

    async logout(userId:string, refreshToken:string){
        const tokenHash = this.hashRefreshToken(refreshToken)
        const storedToken = await this.refreshTokenRepo.findOneBy({
            tokenHash,userId
        })

        if(storedToken){
            await this.revokeFamilyToken(storedToken.familyId)
        }

        return {msg: "Logged out successfully"}
    }


    getProfile(userId: string) {
        return this.userService.findProfile(userId);
    }

    updateProfile(userId:string,dto:UpdateProfileDTO){
        return this.userService.update(userId,dto)
    }
}
