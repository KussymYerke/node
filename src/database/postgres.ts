import { Pool } from 'pg';
import { env } from '../config/env.js';

let pool: Pool | undefined;

export function getPostgresPool(): Pool {
  pool ??= new Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 3_000,
  });

  return pool;
}

export async function closePostgresPool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
