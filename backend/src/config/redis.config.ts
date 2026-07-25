import IORedis from 'ioredis';
import { env } from './env.config';

/** Shared Redis connection for BullMQ queue + worker. */
export const redisConnection = new IORedis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  connectTimeout: 5000,
  retryStrategy(times) {
    if (times > 8) return null;
    return Math.min(times * 150, 1000);
  },
});

redisConnection.on('error', (error) => {
  console.error('Redis error:', error.message);
});

const waitUntilReady = (client: IORedis, timeoutMs: number): Promise<void> =>
  new Promise((resolve, reject) => {
    if (client.status === 'ready') {
      resolve();
      return;
    }

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Redis connection timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    const onReady = () => {
      cleanup();
      resolve();
    };

    const onEnd = () => {
      cleanup();
      reject(new Error('Redis connection closed before ready'));
    };

    const cleanup = () => {
      clearTimeout(timer);
      client.off('ready', onReady);
      client.off('end', onEnd);
    };

    client.once('ready', onReady);
    client.once('end', onEnd);
  });

/** Confirm Redis is up before accepting traffic. */
export const assertRedisReady = async (): Promise<void> => {
  try {
    await waitUntilReady(redisConnection, 5000);
    const result = await redisConnection.ping();

    if (result !== 'PONG') {
      throw new Error(`Unexpected Redis ping response: ${String(result)}`);
    }

    console.log('Redis connected!');
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);

    throw new Error(
      [
        `Redis is not reachable at ${env.REDIS_URL}`,
        `Details: ${detail}`,
        'Start Redis before running the server:',
        '  docker start redis',
        '  # or',
        '  docker run -d --name redis -p 6379:6379 redis:7-alpine',
      ].join('\n'),
    );
  }
};
