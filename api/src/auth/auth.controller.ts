import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { AuthService } from './auth.service';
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
}
