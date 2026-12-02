import { Film } from '../films/dto/films.dto'


export interface FilmsRepository {
  findAll(): Promise<Film[]>
  findById(id: string): Promise<Film | null> 

  // bookSeats(
  //   filmId: string,
  //   sessionId: string,
  //   seats: string[],
  // ): Promise<boolean> 
}