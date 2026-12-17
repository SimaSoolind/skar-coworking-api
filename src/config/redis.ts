// Gemensam koppling till Redis (cachen) Adressen från .env
import 'dotenv/config';
import { createClient } from 'redis';

const redisUrl: string = process.env.REDIS_URL ?? 'redis://localhost:6379';
export const redisClient = createClient({ url: redisUrl });

const showRedisError = (error: Error) => {
  console.error('Redis-fel:', error.message);
};
redisClient.on('error', showRedisError);
await redisClient.connect();
export const publishClient = redisClient.duplicate();
export const subscribeClient = redisClient.duplicate();
publishClient.on('error', showRedisError);
subscribeClient.on('error', showRedisError);
await publishClient.connect();
await subscribeClient.connect();