const rateLimit = require('express-rate-limit');
const { ERROR_MESSAGES } = require('../constants/errorMessages');

// General API rate limit: 100 requests per 15 min per IP
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: ERROR_MESSAGES.RATE_LIMIT,
  },
  skip: (req) => req.user?.role === 'admin',
});

// Auth routes rate limit: 10 requests per 15 min per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please wait 15 minutes.',
  },
});

// Login specifically: 5 attempts before lockout
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes.',
  },
});

// Upload limiter
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50,
  message: {
    success: false,
    message: 'Too many upload requests. Please try again later.',
  },
});

// Notification/Email blast
const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Too many email requests. Please try again later.',
  },
});

module.exports = {
  generalLimiter,
  authLimiter,
  loginLimiter,
  uploadLimiter,
  emailLimiter,
};
