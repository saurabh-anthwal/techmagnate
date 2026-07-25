import { BULK_BATCH_SIZE } from '../constants/bulk.constant';
import { HTTP_STATUS } from '../constants/http-status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { bulkTaskQueue } from '../queues/bulk-task.queue';
import { AppError } from '../utils/app-error.util';
import {
  chunkRows,
  parseTasksCsv,
  validateCsvRows,
} from '../utils/csv.util';
import { taskService } from './task.service';

export const bulkTaskService = {
  uploadCsv: async (file: Express.Multer.File | undefined, created_by: string) => {
    if (!file?.buffer?.length) {
      throw new AppError(MESSAGES.CSV_REQUIRED, HTTP_STATUS.BAD_REQUEST);
    }

    const { records } = parseTasksCsv(file.buffer);

    if (records.length === 0) {
      throw new AppError(MESSAGES.CSV_EMPTY, HTTP_STATUS.BAD_REQUEST);
    }

    const keywordsInFile = records
      .map((record) => record.keyword ?? '')
      .filter(Boolean);

    const existingKeywords =
      await taskService.findExistingKeywords(keywordsInFile);

    const { validRows, invalidRows } = validateCsvRows(
      records,
      existingKeywords,
    );

    const batches = chunkRows(validRows, BULK_BATCH_SIZE);
    const queuedBatches: Array<{
      batch_number: number;
      job_id: string;
      size: number;
    }> = [];

    try {
      for (const [index, rows] of batches.entries()) {
        const batchNumber = index + 1;
        const job = await bulkTaskQueue.add(`batch-${batchNumber}`, {
          batchNumber,
          totalBatches: batches.length,
          rows,
          created_by,
        });

        queuedBatches.push({
          batch_number: batchNumber,
          job_id: String(job.id),
          size: rows.length,
        });
      }
    } catch {
      throw new AppError(
        MESSAGES.REDIS_UNAVAILABLE,
        HTTP_STATUS.SERVICE_UNAVAILABLE,
      );
    }

    return {
      total_rows: records.length,
      valid_count: validRows.length,
      invalid_count: invalidRows.length,
      invalid_rows: invalidRows,
      batch_size: BULK_BATCH_SIZE,
      batch_count: batches.length,
      batches: queuedBatches,
      created_by,
    };
  },
};
