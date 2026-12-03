import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { FilmsRepository } from 'src/repository/films.repository.interface';
import { FilmsDTO, ScheduleDTO } from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(
    @Inject('FILMS_REPOSITORY') private readonly repository: FilmsRepository,
  ) {}

  async findAll(): Promise<{ total: number; items: FilmsDTO[] }> {
    const films = await this.repository.findAll();
    const items = films.map(({ schedule, ...film }) => {
      void schedule;
      return film;
    });
    return {
      total: items.length,
      items,
    };
  }

  async findSchedule(
    id: string,
  ): Promise<{ total: number; items: ScheduleDTO[] }> {
    const film = await this.repository.findById(id);
    if (!film) {
      throw new NotFoundException('Film not found :( ');
    }

    return {
      total: film.schedule.length,
      items: film.schedule,
    };
  }
}
