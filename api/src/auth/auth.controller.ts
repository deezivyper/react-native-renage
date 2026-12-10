import { Body, Controller, Get, HttpCode, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UpdateProfileDTO } from '../users/dto/update-profile.dto';
import { AuthService } from './auth.service';
import { ChangeEmailDto } from './dto/change-email.dto';
import { ForgotPasswordDTO } from './dto/forgot-password.dto';
import { LogoutDto } from './dto/logout.dto';
import { ResendVerifyDTO } from './dto/resend-verify.dto';
import { ResetPasswordDTO } from './dto/reset-password.dto';
import { VerifyEmailChangeDto } from './dto/verify-email-change.dto';
import { VerifyRegDTO } from './dto/verifyReg.dto';
import { LocalAuthGuard } from './local-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(
        private authService:AuthService
    ){}

    @Public()
    @UseGuards(LocalAuthGuard)
    @Post('login')
    async login(@Req() req: any){
        return this.authService.login(req.user)
    }

    @Public()
    @Post('refresh')
    refresh(@Body('refreshToken') refreshToken:string){
        return this.authService.refresh(refreshToken)
    }

    @Public()
    @Post('signup')
    async register(@Body() dto:CreateUserDto){
        return this.authService.register(dto)
    }

    @Public()
    @Post('resend-verification')
    @HttpCode(202)
    @Throttle({default: {limit: 5, ttl:60_000}})
    async resendVerify(@Body() dto:ResendVerifyDTO){
        return this.authService.resendVerify(dto)
    }


    @Public()
    @Post('verify-email')
    @HttpCode(200)
    @Throttle({default: {limit:5,ttl:60_000}})
    async verifyReg(@Body() dto:VerifyRegDTO){
        return this.authService.verifyReg(dto)
    }

       

    @Post('profile/email-change')
    async requestEmailChange(@Body() dto: ChangeEmailDto, @Req() req: any) {
        return this.authService.requestEmailChange(req.user.id, dto.email);
    }

    
 
    @Post('profile/email-change/verify')
    async verifyEmailChange(@Body() dto: VerifyEmailChangeDto, @Req() req: any) {
        return this.authService.verifyEmailChange(req.user.id, dto.code);
    }

    @Public()
    @Post('forgot-password')
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    async forgotPassword(@Body() dto:ForgotPasswordDTO){
        return this.authService.forgotPassword(dto)
    }


    @Public()
    @Post('reset-password')
    @HttpCode(200)
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    async resetPassword(@Body() dto:ResetPasswordDTO){
        return this.authService.resetPassword(dto)
    }

    @Post('logout')
    logout(@Body() dto:LogoutDto, @Req() req:any){
        return this.authService.logout(req.user.id,dto.refreshToken)
    }

    @Get('profile')
    async profile(@Req() req:any){
        return this.authService.getProfile(req.user.id)
    }

    @Patch('profile')
    updateProfile(@Req() req:any, @Body() dto:UpdateProfileDTO){
        return this.authService.updateProfile(req.user.id,dto)
    }
}

