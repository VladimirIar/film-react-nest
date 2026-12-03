import { Module } from '@nestjs/common';
// import { FilmsMemoryRepository } from './films.repository';
import { databaseProvider } from './database.provider';
import { filmsProvider } from './films.provider';
import { FilmsMongoRepository } from './films.mongo.repository';
import { configProvider } from 'src/app.config.provider';

@Module({
  providers: [
    databaseProvider,
    filmsProvider,
    configProvider,
    {
      provide: 'FILMS_REPOSITORY',
      useClass: FilmsMongoRepository,
    },
  ],
  exports: ['FILMS_REPOSITORY'],
})
export class RepositoryModule {}
