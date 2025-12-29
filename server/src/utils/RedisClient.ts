// src/utils/RedisClient.ts
import Redis from "ioredis";

export class RedisClient {
  private client: Redis;

  constructor() {
    this.client = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
    this.client.on("connect", () => console.log("Connected to Redis!"));
    this.client.on("error", (err) => console.error("Redis Client Error", err));
  }

  async set(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
    try {
      await this.client.setex(key, ttlSeconds, JSON.stringify(value));
      console.log(`Key '${key}' set in Redis with TTL ${ttlSeconds}s.`);
    } catch (error) {
      throw new Error(`Error setting key '${key}' in Redis:\n ${error}`);
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const data = await this.client.get(key);
      if (data) {
        console.log(`Key '${key}' retrieved from Redis.`);
        return JSON.parse(data) as T;
      }
      console.log(`Key '${key}' not found in Redis.`);
      return null;
    } catch (error) {
      throw new Error(`Error getting key '${key}' from Redis:\n ${error}`);
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
      console.log(`Key '${key}' deleted from Redis.`);
    } catch (error) {
      throw new Error(`Error deleting key '${key}' from Redis:\n ${error}`);
    }
  }
}

export const redisClient = new RedisClient();
