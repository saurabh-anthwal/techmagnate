import type { RequestHandler } from 'express';
import multer from 'multer';
import { HTTP_STATUS } from '../constants/http-status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { AppError } from '../utils/app-error.util';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isCsv =
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      file.originalname.toLowerCase().endsWith('.csv');

    if (!isCsv) {
      cb(new AppError(MESSAGES.CSV_INVALID_TYPE, HTTP_STATUS.BAD_REQUEST));
      return;
    }

    cb(null, true);
  },
});

export const uploadCsv: RequestHandler = upload.single('file');
