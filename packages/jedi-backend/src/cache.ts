import { createClient } from 'redis';

const host = process.env.REDIS_HOST || 'redis';
const port = Number(process.env.REDIS_PORT || 6379);

export const redisClient = createClient({ url: `redis://${host}:${port}` });
redisClient.on('error', (err) => console.error('Redis Client Error', err));

export async function connectRedis() {
  if (!redisClient.isOpen) await redisClient.connect();
}

export async function getCached<T>(key: string): Promise<T | null> {
  const raw = await redisClient.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch (err) {
    return null;
  }
}

export async function setCached(key: string, value: unknown, ttlSeconds = 60) {
  await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
}
