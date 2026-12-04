import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { EmailThrottlerGuard } from './email-throttler.guard';
import { RefreshToken } from './entities/refresh-token.entity';
import { JwtStrategy } from './jwt.strategy';
import { LocalStrategy } from './local.strategy';


@Module({
    imports:[UsersModule, 
        TypeOrmModule.forFeature([RefreshToken]), 
        PassportModule.register({defaultStrategy: 'local'}),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async(configService:ConfigService) => ({
                secret: configService.getOrThrow<string>('JWT_SECRET'),
                signOptions: {expiresIn: '15m'}
            })
        }),
        ThrottlerModule.forRoot([
            {name:"default", ttl: 60_000, limit:10}
        ]),
        BullModule.forRootAsync({
            imports:[ConfigModule],
            inject:[ConfigService],
            useFactory: async(config:ConfigService) => ({
                connection: {
                    host: config.getOrThrow('REDIS_HOST'),
                    port: Number(config.getOrThrow('REDIS_PORT')),
                    password: config.get('REDIS_PASSWORD'),
                    ...(config.get('REDIS_TLS') === 'true' ? { tls: {} } : {}),
                },
                defaultJobOptions: {
                    attempts: 5,                                   // try up to 5 times
                    backoff: { type: 'exponential', delay: 2000 }, // wait 2s, 4s, 8s...
                    removeOnComplete: true,                        // don't keep finished jobs
                    removeOnFail: { age: 3600 },                   // keep failures for 1 hour
                },
            })
        })
    ],
    controllers:[AuthController],
    providers: [AuthService, LocalStrategy, JwtStrategy, EmailThrottlerGuard]
})
export class AuthModule {
}
