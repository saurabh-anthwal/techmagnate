import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis.config';
import type { CreateTaskSchema } from '../validators/task.validator';

export const BULK_TASK_QUEUE = 'bulk-tasks';

export type BulkBatchJobData = {
  batchNumber: number;
  totalBatches: number;
  rows: Omit<CreateTaskSchema, 'created_by'>[];
  created_by: string;
};

export const bulkTaskQueue = new Queue<BulkBatchJobData>(BULK_TASK_QUEUE, {
  connection: redisConnection,
  defaultJobOptions: {
    removeOnComplete: 100,
    removeOnFail: 200,
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
  },
});
