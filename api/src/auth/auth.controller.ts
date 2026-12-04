import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { AuthService } from './auth.service';
import { ForgotPasswordDTO } from './dto/forgot-password.dto';
import { LogoutDto } from './dto/logout.dto';
import { ResendVerifyDTO } from './dto/resend-verify.dto';
import { ResetPasswordDTO } from './dto/reset-password.dto';
import { VerifyRegDTO } from './dto/verifyReg.dto';
import { LocalAuthGuard } from './local-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(
        private authService:AuthService
    ){}

    @UseGuards(LocalAuthGuard)
    @Post('login')
    async login(@Req() req: any){
        return this.authService.login(req.user)
    }

    @Post('register')
    async register(@Body() dto:CreateUserDto){
        return this.authService.register(dto)
    }

    @Post('resend-verification')
    @HttpCode(202)
    @Throttle({default: {limit: 5, ttl:60_000}})
    async resendVerify(@Body() dto:ResendVerifyDTO){
        return this.authService.resendVerify(dto)
    }


    @Post('verify-email')
    @HttpCode(200)
    @Throttle({default: {limit:5,ttl:60_000}})
    async verifyReg(@Body() dto:VerifyRegDTO){
        return this.authService.verifyReg(dto)
    }

    @Post('forgot-password')
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    async forgotPassword(@Body() dto:ForgotPasswordDTO){
        return this.authService.forgotPassword(dto)
    }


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
}

