const ERROR_MESSAGES = {
  // Auth
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_IN_USE: 'An account with this email already exists',
  ACCOUNT_LOCKED: 'Account locked due to too many failed attempts. Try again in 15 minutes.',
  ACCOUNT_SUSPENDED: 'Your account has been suspended. Please contact support.',
  ACCOUNT_NOT_VERIFIED: 'Please verify your email address first',
  INVALID_TOKEN: 'Invalid or expired token',
  UNAUTHORIZED: 'Authentication required. Please login.',
  FORBIDDEN: 'You do not have permission to perform this action',
  // Vendor
  VENDOR_NOT_APPROVED: 'Vendor profile is pending approval',
  VENDOR_NOT_FOUND: 'Vendor not found',
  // Booking
  BOOKING_NOT_FOUND: 'Booking not found',
  BOOKING_ALREADY_EXISTS: 'You already have an active booking with this vendor',
  VENDOR_NOT_AVAILABLE: 'Vendor is not available on the selected date',
  // Payment
  PAYMENT_FAILED: 'Payment processing failed. Please try again.',
  PAYMENT_NOT_FOUND: 'Payment record not found',
  // Wedding
  WEDDING_NOT_FOUND: 'Wedding not found',
  // General
  NOT_FOUND: 'Resource not found',
  SERVER_ERROR: 'Internal server error. Please try again later.',
  VALIDATION_ERROR: 'Validation failed. Please check your input.',
  RATE_LIMIT: 'Too many requests. Please slow down.',
};

module.exports = { ERROR_MESSAGES };
