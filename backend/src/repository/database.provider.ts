import { ConfigService } from "@nestjs/config";
import * as mongoose from "mongoose";

export const databaseProvider = {
  provide: 'DATABASE_CONNECTION',
  useFactory: async(config: ConfigService) => {
    const connection = await mongoose.connect(
      config.getOrThrow<string>('DATABASE_URL')
    );
    return connection.connection;
  },
  inject: [ConfigService]
}