import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FilmsRepository } from 'src/repository/films.repository.interface';
import { CreateOrderDTO, TicketResponse } from './dto/order.dto';
import { randomUUID } from 'node:crypto';

@Injectable()
export class OrderService {
  constructor(
    @Inject('FILMS_REPOSITORY') private readonly repostory: FilmsRepository,
  ) {}

  async createOrder(dto: CreateOrderDTO) {
    const items: TicketResponse[] = [];
    const bookings = new Map<
      string,
      {
        filmId: string;
        sessionId: string;
        seats: string[];
      }
    >();

    if (!dto.tickets?.length) {
      throw new BadRequestException('Tickets required');
    }

    for (const ticket of dto.tickets) {
      const film = await this.repostory.findById(ticket.film);

      if (!film) {
        throw new NotFoundException('Film not found');
      }

      const session = film.schedule.find(
        (session) => session.id === ticket.session,
      );
      if (!session) {
        throw new NotFoundException('session not found');
      }

      if (
        !Number.isInteger(ticket.row) ||
        !Number.isInteger(ticket.seat) ||
        ticket.row < 1 ||
        ticket.row > session.rows ||
        ticket.seat < 1 ||
        ticket.seat > session.seats
      ) {
        throw new BadRequestException('Invalid seat number');
      }
      if (
        ticket.price !== session.price ||
        ticket.daytime !== session.daytime
      ) {
        throw new BadRequestException('Invalid ticket data');
      }

      const seat = `${ticket.row}:${ticket.seat}`;
      if (session.taken.includes(seat)) {
        throw new BadRequestException('Seat already taken');
      }

      const key = `${ticket.film}:${ticket.session}`;

      const booking = bookings.get(key) ?? {
        filmId: ticket.film,
        sessionId: ticket.session,
        seats: [],
      };

      if (booking.seats.includes(seat)) {
        throw new BadRequestException('Duplicate seat');
      }

      booking.seats.push(seat);
      bookings.set(key, booking);

      items.push({
        ...ticket,
        id: randomUUID(),
      });
    }

    for (const booking of bookings.values()) {
      const success = await this.repostory.bookSeats(
        booking.filmId,
        booking.sessionId,
        booking.seats,
      );

      if (!success) {
        throw new BadRequestException('seat already taken');
      }
    }
    return {
      total: items.length,
      items,
    };
  }
}
