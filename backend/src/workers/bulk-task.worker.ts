import { Worker } from 'bullmq';
import { redisConnection } from '../config/redis.config';
import {
  BULK_TASK_QUEUE,
  type BulkBatchJobData,
} from '../queues/bulk-task.queue';
import { taskService } from '../services/task.service';

export const startBulkTaskWorker = (): Worker<BulkBatchJobData> => {
  const worker = new Worker<BulkBatchJobData>(
    BULK_TASK_QUEUE,
    async (job) => {
      const { batchNumber, totalBatches, rows, created_by } = job.data;
      console.log(
        `Processing bulk batch ${batchNumber}/${totalBatches} (${rows.length} tasks)`,
      );

      for (const [index, row] of rows.entries()) {
        await taskService.createSingleTask({ ...row, created_by });
        await job.updateProgress(
          Math.round(((index + 1) / rows.length) * 100),
        );
      }

      return { batchNumber, processed: rows.length };
    },
    {
      connection: redisConnection,
      concurrency: 1,
    },
  );

  worker.on('completed', (job) => {
    console.log(`Bulk batch job ${job.id} completed`);
  });

  worker.on('failed', (job, error) => {
    console.error(`Bulk batch job ${job?.id} failed:`, error.message);
  });

  return worker;
};
