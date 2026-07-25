import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny, z } from 'zod';
import { HTTP_STATUS } from '../constants/http-status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { sendError } from '../utils/api-response.util';

export const validateBody = <T extends ZodTypeAny>(schema: T) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);

    if (!parsed.success) {
      sendError(
        res,
        MESSAGES.VALIDATION_FAILED,
        HTTP_STATUS.UNPROCESSABLE_ENTITY,
        parsed.error.flatten().fieldErrors,
      );
      return;
    }

    req.body = parsed.data as z.infer<T>;
    next();
  };
};

export const validateQuery = <T extends ZodTypeAny>(schema: T) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.query);

    if (!parsed.success) {
      sendError(
        res,
        MESSAGES.VALIDATION_FAILED,
        HTTP_STATUS.UNPROCESSABLE_ENTITY,
        parsed.error.flatten().fieldErrors,
      );
      return;
    }

    // Express query can be read-only in some versions — use a custom field
    (req as Request & { validatedQuery: z.infer<T> }).validatedQuery =
      parsed.data as z.infer<T>;
    next();
  };
};
