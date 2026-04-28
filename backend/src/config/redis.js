/**
 * redis.js — Redis client configuration
 * Used for: rate limiting, session caching, OTP storage
 */

let redisClient = null;
let isConnected = false;

const initRedis = async () => {
  try {
    // Try ioredis first (preferred)
    const Redis = require('ioredis');
    redisClient = new Redis({
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_DB || '0'),
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      connectTimeout: 5000,
    });

    redisClient.on('connect', () => {
      isConnected = true;
      require('./logger').info('Redis connected', { service: 'redis' });
    });

    redisClient.on('error', (err) => {
      isConnected = false;
      require('./logger').warn(`Redis error: ${err.message}`, { service: 'redis' });
    });

    redisClient.on('close', () => {
      isConnected = false;
    });

    await redisClient.connect();
  } catch (e) {
    require('./logger').warn(`Redis not available: ${e.message} — caching disabled`, { service: 'redis' });
    redisClient = null;
    isConnected = false;
  }

  return redisClient;
};

const getClient = () => redisClient;

const isReady = () => isConnected && redisClient !== null;

/**
 * Safe get — returns null if Redis unavailable
 */
const get = async (key) => {
  if (!isReady()) return null;
  try { return await redisClient.get(key); } catch { return null; }
};

/**
 * Safe set with optional TTL in seconds
 */
const set = async (key, value, ttlSeconds = null) => {
  if (!isReady()) return false;
  try {
    if (ttlSeconds) await redisClient.set(key, value, 'EX', ttlSeconds);
    else await redisClient.set(key, value);
    return true;
  } catch { return false; }
};

/**
 * Safe delete
 */
const del = async (...keys) => {
  if (!isReady()) return 0;
  try { return await redisClient.del(...keys); } catch { return 0; }
};

/**
 * Safe incr (for rate limiting)
 */
const incr = async (key, ttlSeconds = 60) => {
  if (!isReady()) return null;
  try {
    const val = await redisClient.incr(key);
    if (val === 1) await redisClient.expire(key, ttlSeconds);
    return val;
  } catch { return null; }
};

module.exports = { initRedis, getClient, isReady, get, set, del, incr };
