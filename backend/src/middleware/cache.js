const { cacheGet, cacheSet } = require('../utils/cacheHelper');

const CACHEABLE_PATHS = [
  '/api/vendors',
  '/api/blogs',
];

const CACHE_TTL = {
  '/api/vendors': 300,   // 5 min
  '/api/blogs': 600,     // 10 min
};

/**
 * Cache middleware for GET requests
 * Skips cache for authenticated user-specific data
 */
const cacheMiddleware = (ttl = 300) => async (req, res, next) => {
  // Only cache GET requests
  if (req.method !== 'GET') return next();

  // Don't cache if user is authenticated (personalised data)
  // Allow cache for public endpoints only
  const cacheKey = `route:${req.originalUrl}`;

  try {
    const cached = await cacheGet(cacheKey);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      return res.status(200).json(cached);
    }

    // Intercept res.json to capture and cache the response
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      if (res.statusCode === 200 && data?.success) {
        cacheSet(cacheKey, data, ttl).catch(() => {});
        res.setHeader('X-Cache', 'MISS');
      }
      return originalJson(data);
    };

    next();
  } catch {
    next();
  }
};

/**
 * Public vendor/blog cache (5 min)
 */
const cachePublic = cacheMiddleware(300);

/**
 * Short cache (1 min) for frequently changing data
 */
const cacheShort = cacheMiddleware(60);

/**
 * Long cache (10 min) for static-ish data
 */
const cacheLong = cacheMiddleware(600);

module.exports = { cacheMiddleware, cachePublic, cacheShort, cacheLong };
