import { NotFoundException } from '@nestjs/common';
import { FilmsService } from './films.service';
import { FilmsRepository } from '../repository/films.repository.interface';
import {
  makeFilm,
  makeFilmSummary,
} from '../../test/fixtures/film.fixture';

describe('FilmsService', () => {
  let service: FilmsService;
  let repository: jest.Mocked<FilmsRepository>;

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      bookSeats: jest.fn(),
    };

    service = new FilmsService(repository);
  });

  describe('.findAll', () => {
    it('should return films without their schedules', async () => {
      repository.findAll.mockResolvedValue([makeFilm()]);

      const result = await service.findAll();

      expect(result).toEqual({
        total: 1,
        items: [makeFilmSummary()],
      });

      expect(repository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return an empty list', async () => {
      repository.findAll.mockResolvedValue([]);

      await expect(service.findAll()).resolves.toEqual({
        total: 0,
        items: [],
      });
    });
  });

  describe('.findSchedule', () => {
    it('should return the schedule for the selected film', async () => {
      const film = makeFilm();

      repository.findById.mockResolvedValue(film);

      await expect(service.findSchedule(film.id)).resolves.toEqual({
        total: film.schedule.length,
        items: film.schedule,
      });

      expect(repository.findById).toHaveBeenCalledWith(film.id);
    });

    it('should throw an error if the film does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(
        service.findSchedule('unknown-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});