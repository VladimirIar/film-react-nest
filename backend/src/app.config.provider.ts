import { ConfigService } from '@nestjs/config';

export const configProvider = {
  provide: 'CONFIG',
  useFactory: (config: ConfigService): AppConfig => ({
    database: {
      driver: config.getOrThrow<string>('DATABASE_DRIVER'),
      url: config.getOrThrow<string>('DATABASE_URL'),
    },
  }),
  inject: [ConfigService],
};

export interface AppConfig {
  database: AppConfigDatabase;
}

export interface AppConfigDatabase {
  driver: string;
  url: string;
}
