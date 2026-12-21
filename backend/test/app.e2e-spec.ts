import {
  BadRequestException,
  INestApplication,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { FilmsController } from '../src/films/films.controller';
import { FilmsService } from '../src/films/films.service';
import { OrderController } from '../src/order/order.controller';
import { OrderService } from '../src/order/order.service';
import {
  makeFilm,
  makeFilmSummary,
  makeOrder,
} from './fixtures/film.fixture';

describe('Film API (HTTP)', () => {
  let app: INestApplication;

  const filmsService = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
  };

  const orderService = {
    createOrder: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [FilmsController, OrderController],
      providers: [
        {
          provide: FilmsService,
          useValue: filmsService,
        },
        {
          provide: OrderService,
          useValue: orderService,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api/afisha');

    await app.init();
  });

  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/afisha/films returns all films', async () => {
    const expected = {
      total: 1,
      items: [makeFilmSummary()],
    };

    filmsService.findAll.mockResolvedValue(expected);

    await request(app.getHttpServer())
      .get('/api/afisha/films')
      .expect(200)
      .expect(expected);
  });

  it('GET /api/afisha/films/:id/schedule returns the schedule', async () => {
    const film = makeFilm();

    const expected = {
      total: 1,
      items: film.schedule,
    };

    filmsService.findSchedule.mockResolvedValue(expected);

    await request(app.getHttpServer())
      .get(`/api/afisha/films/${film.id}/schedule`)
      .expect(200)
      .expect(expected);

    expect(filmsService.findSchedule).toHaveBeenCalledWith(film.id);
  });

  it('GET /api/afisha/films/:id/schedule returns 404 for an unknown film', async () => {
    filmsService.findSchedule.mockRejectedValue(
      new NotFoundException(),
    );

    await request(app.getHttpServer())
      .get('/api/afisha/films/unknown-id/schedule')
      .expect(404);
  });

  it('POST /api/afisha/order returns booked tickets', async () => {
    const order = makeOrder();

    const expected = {
      total: 1,
      items: [
        {
          ...order.tickets[0],
          id: 'ticket-1',
        },
      ],
    };

    orderService.createOrder.mockResolvedValue(expected);

    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send(order)
      .expect(200)
      .expect(expected);

    expect(orderService.createOrder).toHaveBeenCalledWith(order);
  });

  it('POST /api/afisha/order returns 400 for an invalid booking', async () => {
    orderService.createOrder.mockRejectedValue(
      new BadRequestException('Seat already taken'),
    );

    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send(makeOrder())
      .expect(400);
  });
});