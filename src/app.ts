import express from 'express';
import { errorHandler } from './common/middleware/error-handler.js';
import { notFoundHandler } from './common/middleware/not-found.js';
import { requestIdMiddleware } from './common/middleware/request-id.js';
import { requestLogger } from './common/middleware/request-logger.js';
import { applicationRouter } from './modules/applications/application.routes.js';
import { databaseRouter } from './modules/database/database.routes.js';
import { healthRouter } from './modules/health/health.routes.js';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(requestIdMiddleware);
app.use(requestLogger);

app.use(healthRouter);
app.use('/database', databaseRouter);
app.use('/applications', applicationRouter);

app.use(notFoundHandler);
app.use(errorHandler);
