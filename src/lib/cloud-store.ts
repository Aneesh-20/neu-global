import { promises as fs } from "node:fs";
import path from "node:path";
import { Redis } from "@upstash/redis";

export type StorageBackendMode = "redis" | "local-file" | "read-only";

export class CloudStorageUnconfiguredError extends Error {
  constructor() {
    super(
      "Live write storage is not configured on this server yet. Connect Upstash Redis in Vercel Storage (UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN) and redeploy to save changes directly from the browser."
    );
    this.name = "CloudStorageUnconfiguredError";
  }
}

function getRedisCredentials(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();

  if (!url || !token) return null;
  return { url, token };
}

let cachedRedis: Redis | null | undefined;

function getRedisClient(): Redis | null {
  if (cachedRedis !== undefined) return cachedRedis;
  const creds = getRedisCredentials();
  if (!creds) {
    cachedRedis = null;
    return null;
  }
  cachedRedis = new Redis({ url: creds.url, token: creds.token });
  return cachedRedis;
}

/**
 * Reports the active storage backend for admin status indicators.
 */
export function getStorageBackendMode(): StorageBackendMode {
  if (getRedisCredentials()) return "redis";
  if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
    return "read-only";
  }
  return "local-file";
}

async function readLocalSeedFile<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "ENOENT" || code === "EROFS" || code === "EACCES") {
      return [];
    }
    throw err;
  }
}

/**
 * Reads JSON array data from Upstash Redis when configured, seeding once
 * from the committed JSON file on first boot, or falls back to local disk.
 */
export async function readCloudOrFileJson<T>(
  redisKey: string,
  filePath: string
): Promise<T[]> {
  const redis = getRedisClient();
  if (redis) {
    const stored = await redis.get<T[]>(redisKey);
    if (Array.isArray(stored)) {
      return stored;
    }

    const seed = await readLocalSeedFile<T>(filePath);
    if (seed.length > 0) {
      await redis.set(redisKey, seed);
    }
    return seed;
  }

  return readLocalSeedFile<T>(filePath);
}

/**
 * Persists JSON array data to Upstash Redis when configured, or writes to
 * local disk in local development.
 */
export async function writeCloudOrFileJson<T>(
  redisKey: string,
  filePath: string,
  records: T[]
): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    await redis.set(redisKey, records);
    return;
  }

  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(records, null, 2), "utf8");
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "EROFS" || code === "EACCES" || code === "ENOENT") {
      throw new CloudStorageUnconfiguredError();
    }
    throw err;
  }
}
