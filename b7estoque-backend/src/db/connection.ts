import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

const url = process.env.DATABASE_URL?.trim();
if (!url) throw new Error('DATABASE_URL não configurada');

// SSL somente para o Supabase; o banco local no Docker segue sem SSL
const isSupabase = /\.supabase\.(co|com)/.test(url);

const queryClient = postgres(url, {
    prepare: false,
    max: process.env.VERCEL ? 1 : 10,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: isSupabase ? 'require' : undefined,
});

export const db = drizzle(queryClient);