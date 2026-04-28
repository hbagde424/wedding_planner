/**
 * cacheHelper.js
 * Redis cache utility — get/set/invalidate with JSON serialization
 * Gracefully degrades if Redis unavailable
 */
const redis = require('../config/redis');

const DEFAULT_TTL = parseInt(process.env.CACHE_DEFAULT_TTL || '300'); // 5 minutes

/**
 * Get cached value (auto-parsed from JSON)
 * @returns {any|null}
 */
const cacheGet = async (key) => {
  try {
    const val = await redis.get(key);
    if (!val) return null;
    return JSON.parse(val);
  } catch { return null; }
};

/**
 * Set cache value (auto-serialized to JSON)
 * @param {string} key
 * @param {any} value
 * @param {number} ttl - seconds (default 5 min)
 */
const cacheSet = async (key, value, ttl = DEFAULT_TTL) => {
  try {
    return await redis.set(key, JSON.stringify(value), ttl);
  } catch { return false; }
};

/**
 * Delete a cached key
 */
const cacheDel = async (...keys) => {
  try {
    return await redis.del(...keys);
  } catch { return 0; }
};

/**
 * Delete all keys matching a pattern prefix
 * e.g. invalidatePattern('vendors:') removes vendors:list, vendors:featured, etc.
 */
const invalidatePattern = async (pattern) => {
  try {
    const client = redis.getClient();
    if (!client || !redis.isReady()) return 0;
    const keys = await client.keys(`${pattern}*`);
    if (keys.length === 0) return 0;
    return await client.del(...keys);
  } catch { return 0; }
};

/**
 * Wrap an async function with cache
 * @param {string} key - Cache key
 * @param {Function} fn - Async function to call on cache miss
 * @param {number} ttl - Cache TTL in seconds
 */
const withCache = async (key, fn, ttl = DEFAULT_TTL) => {
  const cached = await cacheGet(key);
  if (cached !== null) return cached;
  const result = await fn();
  await cacheSet(key, result, ttl);
  return result;
};

// ── Common cache key builders ──────────────────────────────────────────────
const keys = {
  vendorList: (page, limit, filters) => `vendors:list:${page}:${limit}:${JSON.stringify(filters)}`,
  vendorById: (id) => `vendors:${id}`,
  blogList: (page, category) => `blogs:list:${page}:${category}`,
  blogBySlug: (slug) => `blogs:slug:${slug}`,
  weddingById: (id) => `weddings:${id}`,
  dashboardClient: (userId) => `dashboard:client:${userId}`,
  dashboardVendor: (vendorId) => `dashboard:vendor:${vendorId}`,
  dashboardAdmin: () => `dashboard:admin`,
  reportOverview: (weddingId) => `reports:overview:${weddingId}`,
};

module.exports = { cacheGet, cacheSet, cacheDel, invalidatePattern, withCache, keys };
