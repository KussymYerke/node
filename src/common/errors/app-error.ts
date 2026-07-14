import type { ValidationIssue } from '../http/api-response.js';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: ValidationIssue[] | undefined;

  constructor(options: {
    statusCode: number;
    code: string;
    message: string;
    details?: ValidationIssue[];
  }) {
    super(options.message);
    this.name = 'AppError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
  }
}
