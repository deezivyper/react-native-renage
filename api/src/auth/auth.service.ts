import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { RefreshToken } from './entities/refresh-token.entity';

@Injectable()
export class AuthService {
    constructor(
        private configService: ConfigService,
        private userService: UsersService,
        private jwtService: JwtService,
        @InjectRepository(RefreshToken)
        private refreshTokenRepo: Repository<RefreshToken>,
    ){}

    private generateRefreshToken():string{
        return randomBytes(64).toString('base64url')
    }

    private hashRefreshToken(token: string): string {
        return createHash('sha26')
            .update(token)
            .digest('hex')
    }

    private async revokeFamilyToken(familyId:string):Promise<void>{
        await this.refreshTokenRepo.update(familyId,{
            revokedAt: Date.now()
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
            this.refreshTokenRepo.create({tokenHash,expiresAt,familyExpiresAt,familyId})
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

    async validateUser(email:string, pass:string){
        const user = await this.userService.findOneByEmail(email)
        if(!user) throw new NotFoundException('Invalid Credentials')
        const passwordMatched = await bcrypt.compare(pass, user.password)
        if(!passwordMatched) throw new UnauthorizedException('Invalid Credentials')
        
        const {password, ...result} = user
        return user
    }

    async login(user:User){
        const tokens = await this.createTokenPair(user)
        return {user,...tokens}
    }
}
