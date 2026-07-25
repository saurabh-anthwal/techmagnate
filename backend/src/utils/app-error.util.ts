import type { HttpStatusCode } from '../constants/http-status.constant';
import { HTTP_STATUS } from '../constants/http-status.constant';

export class AppError extends Error {
  public readonly statusCode: HttpStatusCode;
  public readonly errors?: unknown;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: HttpStatusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    errors?: unknown,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
