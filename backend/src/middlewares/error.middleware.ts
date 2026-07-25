import type { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.config';
import { HTTP_STATUS } from '../constants/http-status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { AppError } from '../utils/app-error.util';
import { sendError } from '../utils/api-response.util';

export const notFoundHandler = (_req: Request, res: Response) =>
  sendError(res, 'Route not found', HTTP_STATUS.NOT_FOUND);

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): Response => {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.errors);
  }

  if (err instanceof MulterError) {
    return sendError(res, err.message, HTTP_STATUS.BAD_REQUEST);
  }

  if (err instanceof ZodError) {
    return sendError(
      res,
      MESSAGES.VALIDATION_FAILED,
      HTTP_STATUS.UNPROCESSABLE_ENTITY,
      err.flatten().fieldErrors,
    );
  }

  if (env.NODE_ENV === 'development') {
    console.error(err);
  }

  return sendError(
    res,
    MESSAGES.INTERNAL_ERROR,
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  );
};
