import type { NextFunction, Request, Response } from 'express';

export function requestLoggerMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  response.on('finish', () => {
    const durationNs = process.hrtime.bigint() - request.startedAt;
    const durationMs = Number(durationNs) / 1_000_000;

    const log = {
      level: response.statusCode >= 500 ? 'error' : response.statusCode >= 400 ? 'warn' : 'info',
      requestId: request.requestId,
      method: request.method,
      url: request.originalUrl,
      statusCode: response.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    };

    console.log(JSON.stringify(log));
  });

  next();
}
