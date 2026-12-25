import { Film } from '../films/dto/films.dto';

export interface SeatBooking {
  filmId: string;
  sessionId: string;
  seats: string[];
}

export interface FilmsRepository {
  findAll(): Promise<Film[]>;
  findById(id: string): Promise<Film | null>;

  bookSeats(bookings: SeatBooking[]): Promise<boolean>;
}
