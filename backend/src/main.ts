import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'dotenv/config';
import { APP_LOGGER } from './logger/logger.module';
import { LoggerService } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  app.useLogger(app.get<LoggerService>(APP_LOGGER));
  await app.listen(3000, '0.0.0.0');
}
bootstrap();
