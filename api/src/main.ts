import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
    // app.set('trust proxy', 1); //Behind a proxy or loadbalancer Trust forward Otherwise every request appears to come from the proxy and all your users share one limit:
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    transformOptions: {
      enableImplicitConversion: true
    },
    whitelist: true,
    forbidNonWhitelisted: true 
  }))
  const config = app.get(ConfigService);
  const port = config.getOrThrow<number>('PORT', 3000);
  await app.listen(port);
}
void bootstrap();
