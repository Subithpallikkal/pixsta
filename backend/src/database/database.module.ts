import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const DATABASE_PROVIDER = 'DATABASE';

const databaseProvider = {
  provide: DATABASE_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const pool = new Pool({
      connectionString: configService.get<string>('DATABASE_URL'),
    });
    return drizzle(pool, { schema });
  },
};

@Module({
  providers: [databaseProvider],
  exports: [DATABASE_PROVIDER],
})
export class DatabaseModule {}

export { DATABASE_PROVIDER };
export const databaseSchema = schema;
