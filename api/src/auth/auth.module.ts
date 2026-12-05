import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailModule } from '../mail/mail.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { EmailThrottlerGuard } from './email-throttler.guard';
import { EmailVerificationChallenge } from './entities/email-verification-challenge.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { JwtStrategy } from './jwt.strategy';
import { LocalStrategy } from './local.strategy';


@Module({
    imports:[UsersModule, 
        TypeOrmModule.forFeature([RefreshToken,EmailVerificationChallenge]), 
        PassportModule.register({defaultStrategy: 'local'}),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async(configService:ConfigService) => ({
                secret: configService.getOrThrow<string>('JWT_SECRET'),
                signOptions: {expiresIn: '15m'}
            })
        }),
        MailModule,
        ThrottlerModule.forRoot([
            {name:"default", ttl: 60_000, limit:10}
        ]),
    ],
    controllers:[AuthController],
    providers: [AuthService, LocalStrategy, JwtStrategy, EmailThrottlerGuard]
})
export class AuthModule {
}
