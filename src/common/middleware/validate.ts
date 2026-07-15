import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';
import { AppError } from '../errors/app-error.js';

type RequestPart = 'body' | 'params' | 'query';

export function validate(part: RequestPart, schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req[part]);

    if (!result.success) {
      return next(
        new AppError(
          400,
          'VALIDATION_ERROR',
          `Invalid request ${part}`,
          result.error.flatten(),
        ),
      );
    }

    Object.defineProperty(req, part, {
      value: result.data,
      configurable: true,
      enumerable: true,
      writable: true,
    });

    next();
  };
}
