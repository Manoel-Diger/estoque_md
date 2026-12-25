import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is not set');
}

const isProduction = process.env.NODE_ENV === 'production';

const queryClient = postgres(process.env.DATABASE_URL, {
    prepare: false,
    max: isProduction ? 1 : 10,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: isProduction ? 'require' : undefined,
});

export const db = drizzle(queryClient);