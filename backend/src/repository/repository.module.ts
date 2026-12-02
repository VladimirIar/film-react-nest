import { Module } from '@nestjs/common';
import { FilmsMemoryRepository } from './films.repository';
import { databaseProvider } from './database.provider';
import { filmsProvider } from './films.provider';
import { FilmsMongoRepository } from './films.mongo.repository';

@Module({
  providers: [
    databaseProvider,
    filmsProvider,  
  {
    provide: 'FILMS_REPOSITORY',
    useClass: FilmsMongoRepository
  }],
  exports: ['FILMS_REPOSITORY']
})
export class RepositoryModule {}
