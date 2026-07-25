import type { Response } from 'express';
import type { HttpStatusCode } from '../constants/http-status.constant';
import { HTTP_STATUS } from '../constants/http-status.constant';

type ApiSuccessResponse<T> = {
  success: true;
  message: string;
  data: T;
};

type ApiErrorResponse = {
  success: false;
  message: string;
  errors?: unknown;
};

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string,
  statusCode: HttpStatusCode = HTTP_STATUS.OK,
): Response => {
  const body: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
  };

  return res.status(statusCode).json(body);
};

export const sendError = (
  res: Response,
  message: string,
  statusCode: HttpStatusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  errors?: unknown,
): Response => {
  const body: ApiErrorResponse = {
    success: false,
    message,
    ...(errors !== undefined ? { errors } : {}),
  };

  return res.status(statusCode).json(body);
};
