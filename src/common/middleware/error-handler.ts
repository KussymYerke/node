import type { ErrorRequestHandler } from 'express';
import { env } from '../../config/env.js';
import { AppError } from '../errors/app-error.js';

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      code: error.code,
      message: error.message,
      details: error.details,
      requestId: req.requestId,
    });
    return;
  }

  console.error(
    JSON.stringify({
      level: 'error',
      type: 'unhandled_error',
      requestId: req.requestId,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    }),
  );

  res.status(500).json({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Internal server error',
    details: env.NODE_ENV === 'development' && error instanceof Error ? error.message : null,
    requestId: req.requestId,
  });
};
