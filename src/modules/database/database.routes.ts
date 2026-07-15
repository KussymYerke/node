import { Router } from 'express';
import { AppError } from '../../common/errors/app-error.js';
import { asyncHandler } from '../../common/middleware/async-handler.js';
import { getPostgresPool } from '../../database/postgres.js';

export const databaseRouter = Router();

databaseRouter.get(
  '/health',
  asyncHandler(async (_req, res) => {
    try {
      const result = await getPostgresPool().query<{
        database: string;
        serverTime: string;
      }>('SELECT current_database() AS database, NOW()::text AS "serverTime"');

      res.status(200).json({ status: 'ok', ...result.rows[0] });
    } catch (error) {
      throw new AppError(
        503,
        'DATABASE_UNAVAILABLE',
        'PostgreSQL is unavailable. Run npm run db:up and check DATABASE_URL.',
        error instanceof Error ? error.message : null,
      );
    }
  }),
);
