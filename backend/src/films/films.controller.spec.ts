import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';
import {
  makeFilm,
  makeFilmSummary,
} from '../../test/fixtures/film.fixture';

describe('FilmsController', () => {
  let controller: FilmsController;
  let module: TestingModule;

  let service: jest.Mocked<
    Pick<FilmsService, 'findAll' | 'findSchedule'>
  >;

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findSchedule: jest.fn(),
    };

    module = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [
        {
          provide: FilmsService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<FilmsController>(FilmsController);
  });

  afterEach(async () => {
    await module.close();
  });

  describe('.findAll', () => {
    it('should return all films', async () => {
      const expected = {
        total: 1,
        items: [makeFilmSummary()],
      };

      service.findAll.mockResolvedValue(expected);

      const result = await controller.findAll();

      expect(result).toEqual(expected);
      expect(service.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return an empty list if there are no films', async () => {
      const expected = {
        total: 0,
        items: [],
      };

      service.findAll.mockResolvedValue(expected);

      await expect(controller.findAll()).resolves.toEqual(expected);
    });
  });

  describe('.findSchedule', () => {
    it('should return the schedule for the requested film', async () => {
      const film = makeFilm();

      const expected = {
        total: film.schedule.length,
        items: film.schedule,
      };

      service.findSchedule.mockResolvedValue(expected);

      const result = await controller.findSchedule(film.id);

      expect(result).toEqual(expected);

      expect(service.findSchedule).toHaveBeenCalledTimes(1);
      expect(service.findSchedule).toHaveBeenCalledWith(film.id);
    });

    it('should propagate an error if the film does not exist', async () => {
      service.findSchedule.mockRejectedValue(
        new NotFoundException('Film not found'),
      );

      await expect(
        controller.findSchedule('unknown-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
