import { AppError } from './app-error.js';

export class BadRequestError extends AppError {
  constructor(message = 'Bad request') {
    super({ statusCode: 400, code: 'BAD_REQUEST', message });
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super({ statusCode: 404, code: 'NOT_FOUND', message: `${resource} not found` });
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super({ statusCode: 409, code: 'CONFLICT', message });
  }
}
