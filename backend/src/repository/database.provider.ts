import * as mongoose from 'mongoose';
import { AppConfig } from 'src/app.config.provider';

export const databaseProvider = {
  provide: 'DATABASE_CONNECTION',
  useFactory: async (config: AppConfig) => {
    const connection = await mongoose.connect(config.database.url);
    return connection.connection;
  },
  inject: ['CONFIG'],
};
