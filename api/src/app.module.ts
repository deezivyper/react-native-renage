import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { createObserveModule } from '@nestjs/observe';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { typeOrmAsyncConfig } from './db/data-source';
import { validate } from './env.validation';
import { MailModule } from './mail/mail.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { UsersModule } from './users/users.module';


export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    // ObserveModule.forRoot({
    //   appKey: 'YOUR_APP_KEY',
    //   appSecret: 'YOUR_APP_SECRET',
    //   serviceId: 'api',
    // }),
    ConfigModule.forRoot({
      envFilePath: [`${process.cwd()}/.env`],
      isGlobal: true,
      override: true,
      skipProcessEnv: true,
      ignoreEnvFile: process.env.NODE_ENV === 'production',
      validate
    }),
    TypeOrmModule.forRootAsync(typeOrmAsyncConfig),
    UsersModule,
    AuthModule,
    MailModule,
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
    }),
    SubscriptionModule
],
  controllers: [AppController],
  providers: [AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard
    }
  ],
})
export class AppModule {}
