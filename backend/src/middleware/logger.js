const winston = require('winston');
const morgan = require('morgan');

// Get logger instance
const logger = require('../config/logger');

/**
 * Morgan HTTP request logger middleware
 * Uses winston as the stream target
 */
const httpLogger = morgan(
  ':remote-addr - :method :url :status :res[content-length] - :response-time ms',
  {
    stream: {
      write: (message) => logger.info(message.trim(), { service: 'http' }),
    },
    skip: (req) => {
      // Skip health check endpoint logging in production
      return process.env.NODE_ENV === 'production' && req.url === '/health';
    },
  }
);

/**
 * Request timing middleware
 */
const requestTimer = (req, res, next) => {
  req.startTime = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - req.startTime;
    if (duration > 1000) {
      logger.warn(`Slow request: ${req.method} ${req.url} took ${duration}ms`, { service: 'performance' });
    }
  });
  next();
};

module.exports = { httpLogger, requestTimer };
