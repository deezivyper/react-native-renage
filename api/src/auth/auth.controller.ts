import { Controller, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './local-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(
        private authService:AuthService
    ){}

    @UseGuards(LocalAuthGuard)
    async login(@Req() req: any){
        return this.authService.login(req.user)
    }
}
