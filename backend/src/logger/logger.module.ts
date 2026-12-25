import { LoggerService, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TskvLogger } from './tskv.logger';

export const APP_LOGGER = Symbol('APP_LOGGER');

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: APP_LOGGER,
      inject: [ConfigService],
      useFactory: (config: ConfigService): LoggerService => {
        const loggerType = config.get<string>('LOGGER_TYPE', 'dev');

        switch (loggerType) {
          case 'json':
            return new JsonLogger();

          case 'tskv':
            return new TskvLogger();

          case 'dev':
            return new DevLogger();

          default:
            throw new Error(`Unknown logger type: ${loggerType}`);
        }
      },
    },
  ],
  exports: [APP_LOGGER],
})
export class LoggerModule {}
