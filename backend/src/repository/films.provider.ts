import { Connection } from 'mongoose';
import { FilmSchena } from './schemas/film.schema';

export const filmsProvider = {
  provide: 'FILM_MODEL',
  useFactory: (connection: Connection) => {
    return connection.model('Film', FilmSchena, 'films');
  },
  inject: ['DATABASE_CONNECTION'],
};
