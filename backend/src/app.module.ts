import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ConfigModule } from '@nestjs/config';
import * as path from 'node:path';
import { FilmsModule } from './films/films.module';
import { OrderModule } from './order/order.module';
import { RepositoryModule } from './repository/repository.module';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Film } from './repository/entities/film.entity';
import { Schedule } from './repository/entities/schedule.entity';

import { LoggerModule } from './logger/logger.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    LoggerModule,
    FilmsModule,
    OrderModule,
    ServeStaticModule.forRoot({
      rootPath: path.join(process.cwd(), 'public', 'content', 'afisha'),
      serveRoot: '/content/afisha',
    }),
    RepositoryModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const dbUrl = new URL(config.getOrThrow<string>('DATABASE_URL'));

        const username = config.getOrThrow<string>('DATABASE_USERNAME');
        const password = config.getOrThrow<string>('DATABASE_PASSWORD');

        return {
          type: 'postgres',

          host: dbUrl.hostname,
          port: Number(dbUrl.port || 5432),
          database: dbUrl.pathname.slice(1),

          username,
          password,

          entities: [Film, Schedule],

          synchronize: false,
          logging: config.get<string>('LOGGER_TYPE', 'dev') === 'dev',
        };
      },
    }),
  ],
  controllers: [],
})
export class AppModule {}
