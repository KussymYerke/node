import { Router } from 'express';
import { env } from '../../config/env.js';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

healthRouter.get('/version', (_req, res) => {
  res.status(200).json({ version: env.APP_VERSION, environment: env.NODE_ENV });
});
