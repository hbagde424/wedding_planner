const compression = require('compression');

/**
 * Compression middleware configuration
 * Compresses responses > 1KB using gzip/deflate/br
 */
const compressionMiddleware = compression({
  // Only compress responses above 1KB
  threshold: 1024,

  // Compression level: 6 balances speed vs size (1=fast, 9=best compression)
  level: 6,

  // Custom filter: skip already-compressed content types
  filter: (req, res) => {
    const contentType = res.getHeader('Content-Type') || '';

    // Don't compress images, videos, or already-compressed formats
    const skipTypes = ['image/', 'video/', 'audio/', 'application/zip', 'application/pdf'];
    if (skipTypes.some((t) => contentType.includes(t))) return false;

    // Use default compression filter for everything else
    return compression.filter(req, res);
  },
});

module.exports = compressionMiddleware;
