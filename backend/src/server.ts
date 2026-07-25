import { app } from './app';
import { connectDatabase } from './config/database.config';
import { env } from './config/env.config';
import { assertRedisReady } from './config/redis.config';
import { startBulkTaskWorker } from './workers/bulk-task.worker';

const startServer = async (): Promise<void> => {
  console.log('Checking dependencies...');

  await connectDatabase();
  await assertRedisReady();

  startBulkTaskWorker();

  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
    console.log('Bulk task worker started');
  });
};

startServer().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);

  console.error('\nFailed to start server\n');
  console.error(message);
  console.error('\nFix the dependency above, then run: npm run dev\n');

  process.exit(1);
});
