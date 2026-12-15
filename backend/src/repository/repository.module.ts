import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Film } from './entities/film.entity';
import { Schedule } from './entities/schedule.entity';
import { FilmsTypeOrmRepository } from './films.typeorm.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Film, Schedule])],
  providers: [
    {
      provide: 'FILMS_REPOSITORY',
      useClass: FilmsTypeOrmRepository,
    },
  ],
  exports: ['FILMS_REPOSITORY'],
})
export class RepositoryModule {}
