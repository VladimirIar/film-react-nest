import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { FilmsRepository } from '../repository/films.repository.interface';
import {
  makeFilm,
  makeOrder,
} from '../../test/fixtures/film.fixture';

describe('OrderService', () => {
  let service: OrderService;
  let repository: jest.Mocked<FilmsRepository>;

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      bookSeats: jest.fn(),
    };

    repository.findById.mockResolvedValue(makeFilm());
    repository.bookSeats.mockResolvedValue(true);

    service = new OrderService(repository);
  });

  describe('.createOrder', () => {
    it('should successfully book a ticket', async () => {
      const order = makeOrder();

      const result = await service.createOrder(order);

      expect(result).toEqual({
        total: 1,
        items: [
          {
            ...order.tickets[0],
            id: expect.any(String),
          },
        ],
      });

      expect(repository.bookSeats).toHaveBeenCalledTimes(1);

      expect(repository.bookSeats).toHaveBeenCalledWith(
        order.tickets[0].film,
        order.tickets[0].session,
        ['1:1'],
      );
    });

    it('should reject an empty order', async () => {
      const order = makeOrder();
      order.tickets = [];

      await expect(service.createOrder(order)).rejects.toThrow(
        BadRequestException,
      );

      expect(repository.bookSeats).not.toHaveBeenCalled();
    });

    it('should reject an order for a non-existing film', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(
        service.createOrder(makeOrder()),
      ).rejects.toThrow(NotFoundException);

      expect(repository.bookSeats).not.toHaveBeenCalled();
    });

    it('should reject an order for a non-existing session', async () => {
      const order = makeOrder();
      order.tickets[0].session = 'unknown-session';

      await expect(
        service.createOrder(order),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject an invalid seat number', async () => {
      const order = makeOrder();
      order.tickets[0].seat = 100;

      await expect(
        service.createOrder(order),
      ).rejects.toThrow('Invalid seat number');
    });

    it('should reject incorrect ticket data', async () => {
      const order = makeOrder();
      order.tickets[0].price = 1;

      await expect(
        service.createOrder(order),
      ).rejects.toThrow('Invalid ticket data');
    });

    it('should reject an already taken seat', async () => {
      const film = makeFilm();
      film.schedule[0].taken = ['1:1'];

      repository.findById.mockResolvedValue(film);

      await expect(
        service.createOrder(makeOrder()),
      ).rejects.toThrow('Seat already taken');

      expect(repository.bookSeats).not.toHaveBeenCalled();
    });

    it('should reject duplicate seats in the same order', async () => {
      const order = makeOrder();

      order.tickets.push({ ...order.tickets[0] });

      await expect(
        service.createOrder(order),
      ).rejects.toThrow('Duplicate seat');

      expect(repository.bookSeats).not.toHaveBeenCalled();
    });

    it('should reject an unsuccessful booking', async () => {
      repository.bookSeats.mockResolvedValue(false);

      await expect(
        service.createOrder(makeOrder()),
      ).rejects.toThrow(BadRequestException);
    });
  });
});