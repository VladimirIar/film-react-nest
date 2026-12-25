import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { makeOrder } from '../../test/fixtures/film.fixture';

describe('OrderController', () => {
  let controller: OrderController;
  let module: TestingModule;

  let service: jest.Mocked<Pick<OrderService, 'createOrder'>>;

  beforeEach(async () => {
    service = {
      createOrder: jest.fn(),
    };

    module = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<OrderController>(OrderController);
  });

  afterEach(async () => {
    await module.close();
  });

  describe('.createOrder', () => {
    it('should create an order and return booked tickets', async () => {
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

      service.createOrder.mockResolvedValue(expected);

      const result = await controller.createOrder(order);

      expect(result).toEqual(expected);
      expect(service.createOrder).toHaveBeenCalledTimes(1);
      expect(service.createOrder).toHaveBeenCalledWith(order);
    });

    it('should propagate a booking error', async () => {
      const order = makeOrder();

      service.createOrder.mockRejectedValue(
        new BadRequestException('Seat already taken'),
      );

      await expect(controller.createOrder(order)).rejects.toThrow(
        'Seat already taken',
      );
    });
  });
});
