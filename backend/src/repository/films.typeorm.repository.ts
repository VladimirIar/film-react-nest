import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FilmsRepository, SeatBooking } from './films.repository.interface';
import { Film as FilmEntity } from './entities/film.entity';
import { Film as FilmDTO } from '../films/dto/films.dto';
import { Schedule as ScheduleEntity } from './entities/schedule.entity';

@Injectable()
export class FilmsTypeOrmRepository implements FilmsRepository {
  constructor(
    @InjectRepository(FilmEntity)
    private readonly filmRepository: Repository<FilmEntity>,
  ) {}

  async findAll(): Promise<FilmDTO[]> {
    const films = await this.filmRepository.find({
      relations: {
        schedule: true,
      },
    });

    return films.map((film) => ({
      id: film.id,
      rating: film.rating,
      director: film.director,
      tags: this.toArray(film.tags),
      image: film.image,
      cover: film.cover,
      title: film.title,
      about: film.about,
      description: film.description,

      schedule: film.schedule.map((session) => ({
        id: session.id,
        daytime: session.daytime,
        hall: session.hall,
        rows: session.rows,
        seats: session.seats,
        price: session.price,
        taken: this.toArray(session.taken),
      })),
    }));
  }

  private toArray(value: string): string[] {
    return value
      ? value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
  }

  async findById(id: string): Promise<FilmDTO | null> {
    const film = await this.filmRepository.findOne({
      where: { id },
      relations: {
        schedule: true,
      },
    });

    if (!film) {
      return null;
    }

    return {
      id: film.id,
      rating: film.rating,
      director: film.director,
      tags: this.toArray(film.tags),
      image: film.image,
      cover: film.cover,
      title: film.title,
      about: film.about,
      description: film.description,

      schedule: film.schedule.map((session) => ({
        id: session.id,
        daytime: session.daytime,
        hall: session.hall,
        rows: session.rows,
        seats: session.seats,
        price: session.price,
        taken: this.toArray(session.taken),
      })),
    };
  }

  async bookSeats(bookings: SeatBooking[]): Promise<boolean> {
    if (!bookings.length) {
      return false;
    }

    return this.filmRepository.manager.transaction(async (manager) => {
      const updates: {
        schedule: ScheduleEntity;
        taken: string;
      }[] = [];

      const sortedBookings = [...bookings].sort((a, b) =>
        a.sessionId.localeCompare(b.sessionId),
      );

      const processedSessions = new Set<string>();

      for (const { filmId, sessionId, seats } of sortedBookings) {
        if (processedSessions.has(sessionId)) {
          return false;
        }

        processedSessions.add(sessionId);

        const schedule = await manager
          .getRepository(ScheduleEntity)
          .createQueryBuilder('schedule')
          .innerJoin('schedule.film', 'film')
          .where('schedule.id = :sessionId', { sessionId })
          .andWhere('film.id = :filmId', { filmId })
          .setLock('pessimistic_write', undefined, ['schedule'])
          .getOne();

        if (!schedule) {
          return false;
        }

        const taken = this.toArray(schedule.taken);
        const uniqueSeats = [...new Set(seats)];

        if (!seats.length || uniqueSeats.length !== seats.length) {
          return false;
        }

        if (seats.some((seat) => taken.includes(seat))) {
          return false;
        }

        updates.push({
          schedule,
          taken: [...taken, ...seats].join(','),
        });
      }

      for (const { schedule, taken } of updates) {
        schedule.taken = taken;
      }

      await manager.save(updates.map(({ schedule }) => schedule));

      return true;
    });
  }
}
