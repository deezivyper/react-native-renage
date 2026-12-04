import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'path';
import { MAIL_QUEUE } from './mail.constants';
import { MailProcessor } from './mail.processor';
import { MailProducer } from './mail.producer';
import { MailService } from './mail.service';


@Module({
  imports:[
    BullModule.registerQueue({
      name: MAIL_QUEUE
    }),
    MailerModule.forRootAsync({
      imports:[ConfigModule],
      inject: [ConfigService],
      useFactory: (config:ConfigService) => ({
        transport: {
          host: config.getOrThrow<string>('MAIL_HOST'),
          port: config.getOrThrow<number>('MAIL_PORT'),
          auth: {
            user: config.getOrThrow<string>('MAIL_USER'),
            pass: config.getOrThrow<string>('MAIL_PASS')
        },
        maxConnections:5,
        pool:true, // reuse connections instead of reconnecting per email
        defaults:{
          from : config.getOrThrow<string>('MAIL_FROM'),
        }
        },
        template:{
          dir: join(process.cwd(), 'src/mail/templates'), // path to .hbs files
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        }
        })
    })
  ],
  providers: [MailService,MailProcessor,MailProducer],
  exports: [MailProducer]
})
export class MailModule {}
