import { Film, FilmsDTO } from '../../src/films/dto/films.dto';
import { CreateOrderDTO } from '../../src/order/dto/order.dto';

export function makeFilmSummary(): FilmsDTO {
  return {
    id: 'film-1',
    title: 'Test film',
    rating: 8,
    director: 'Test director',
    tags: ['Drama'],
    image: '/image.jpg',
    cover: '/cover.jpg',
    about: 'Short description',
    description: 'Full description',
  };
}

export function makeFilm(): Film {
  return {
    ...makeFilmSummary(),
    schedule: [
      {
        id: 'session-1',
        daytime: '2024-06-28T10:00:53+03:00',
        hall: 1,
        rows: 5,
        seats: 10,
        price: 350,
        taken: [],
      },
    ],
  };
}

export function makeOrder(): CreateOrderDTO {
  const film = makeFilm();
  const session = film.schedule[0];

  return {
    email: 'test@example.com',
    phone: '+79990000000',
    tickets: [
      {
        film: film.id,
        session: session.id,
        daytime: session.daytime,
        row: 1,
        seat: 1,
        price: session.price,
      },
    ],
  };
}
