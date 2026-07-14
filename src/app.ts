import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandlerMiddleware } from './common/middleware/error-handler.middleware.js';
import { notFoundMiddleware } from './common/middleware/not-found.middleware.js';
import { requestContextMiddleware } from './common/middleware/request-context.middleware.js';
import { requestLoggerMiddleware } from './common/middleware/request-logger.middleware.js';
import { createApplicationRouter } from './modules/applications/routes/application.routes.js';

export interface CreateAppOptions {
  seedApplications?: boolean;
}

export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestContextMiddleware);
  app.use(requestLoggerMiddleware);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (request, response) => {
    response.status(200).json({
      success: true,
      data: {
        status: 'ok',
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
      requestId: request.requestId,
    });
  });

  app.get('/version', (request, response) => {
    response.status(200).json({
      success: true,
      data: {
        name: 'university-services-backend',
        version: env.APP_VERSION,
        environment: env.NODE_ENV,
      },
      requestId: request.requestId,
    });
  });

  app.use(
    '/api/applications',
    createApplicationRouter({ seed: options.seedApplications ?? true }),
  );

  app.use(notFoundMiddleware);
  app.use(errorHandlerMiddleware);

  return app;
}
