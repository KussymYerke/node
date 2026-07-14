import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';
import type { ApiErrorBody } from '../http/api-response.js';

interface JsonSyntaxError extends SyntaxError {
  status?: number;
  body?: unknown;
}

function isJsonSyntaxError(error: Error): error is JsonSyntaxError {
  return error instanceof SyntaxError && 'body' in error && 'status' in error;
}

export const errorHandlerMiddleware: ErrorRequestHandler = (
  error: Error,
  request,
  response,
  _next,
): void => {
  const malformedJson = isJsonSyntaxError(error) && error.status === 400;
  const isOperational = error instanceof AppError;
  const statusCode = malformedJson ? 400 : isOperational ? error.statusCode : 500;
  const code = malformedJson
    ? 'INVALID_JSON'
    : isOperational
      ? error.code
      : 'INTERNAL_SERVER_ERROR';
  const message = malformedJson
    ? 'Request body contains malformed JSON'
    : isOperational
      ? error.message
      : 'Unexpected server error';

  console.error(
    JSON.stringify({
      level: 'error',
      requestId: request.requestId,
      statusCode,
      code,
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? undefined : error.stack,
    }),
  );

  const body: ApiErrorBody = {
    success: false,
    error: {
      code,
      message,
      ...(isOperational && error.details ? { details: error.details } : {}),
    },
    requestId: request.requestId,
  };

  response.status(statusCode).json(body);
};
