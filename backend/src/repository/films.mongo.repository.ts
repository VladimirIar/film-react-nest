import { Inject, Injectable } from "@nestjs/common";
import { Model } from "mongoose"; 
import { FilmsRepository } from "./films.repository.interface";
import { Film } from "../films/dto/films.dto";

@Injectable()
export class FilmsMongoRepository implements FilmsRepository {
  constructor(@Inject('FILM_MODEL') private readonly filmModel: Model<Film>){}

  async findAll(): Promise<Film[]> {
    return this.filmModel.find().select('-_id -__v').lean().exec();
  }

  async findById(id: string): Promise<Film | null> {
    return this.filmModel.findOne({id}).select('-_id -__v').lean().exec()
  }
}