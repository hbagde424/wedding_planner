const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware to check validation results and return errors
 */
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ─────────────────────────────────────────────────────────────────────────────
// AUTH VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────
const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain a lowercase letter')
    .matches(/\d/).withMessage('Password must contain a number')
    .matches(/[!@#$%^&*]/).withMessage('Password must contain a special character (!@#$%^&*)'),
  body('role').optional().isIn(['client', 'vendor']).withMessage('Role must be client or vendor'),
  body('phone').optional().isMobilePhone('en-IN').withMessage('Valid Indian phone number required'),
  handleValidation,
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidation,
];

const validateForgotPassword = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  handleValidation,
];

const validateResetPassword = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Uppercase letter required')
    .matches(/\d/).withMessage('Number required'),
  handleValidation,
];

// ─────────────────────────────────────────────────────────────────────────────
// WEDDING VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────
const validateCreateWedding = [
  body('title').trim().notEmpty().withMessage('Wedding title is required').isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('weddingDate').isISO8601().withMessage('Valid wedding date is required')
    .custom((v) => new Date(v) > new Date()).withMessage('Wedding date must be in the future'),
  body('budget').isNumeric().withMessage('Budget must be a number').isInt({ min: 10000 }).withMessage('Minimum budget is ₹10,000'),
  handleValidation,
];

// ─────────────────────────────────────────────────────────────────────────────
// BOOKING VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────
const validateCreateBooking = [
  body('vendorId').notEmpty().withMessage('Vendor ID is required').isMongoId().withMessage('Invalid vendor ID'),
  body('weddingId').notEmpty().withMessage('Wedding ID is required').isMongoId().withMessage('Invalid wedding ID'),
  body('serviceType').notEmpty().withMessage('Service type is required'),
  body('eventDate').isISO8601().withMessage('Valid event date is required')
    .custom((v) => new Date(v) > new Date()).withMessage('Event date must be in the future'),
  body('amount').isNumeric().withMessage('Amount must be a number').isFloat({ min: 1 }).withMessage('Amount must be positive'),
  handleValidation,
];

// ─────────────────────────────────────────────────────────────────────────────
// REVIEW VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────
const validateCreateReview = [
  body('vendorId').isMongoId().withMessage('Invalid vendor ID'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('comment').trim().isLength({ min: 10, max: 1000 }).withMessage('Comment must be 10-1000 characters'),
  handleValidation,
];

// ─────────────────────────────────────────────────────────────────────────────
// GUEST VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────
const validateAddGuest = [
  body('name').trim().notEmpty().withMessage('Guest name is required').isLength({ max: 100 }).withMessage('Name too long'),
  body('email').optional().isEmail().withMessage('Invalid email'),
  body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
  body('weddingId').isMongoId().withMessage('Invalid wedding ID'),
  body('rsvpStatus').optional().isIn(['pending', 'confirmed', 'declined', 'maybe']).withMessage('Invalid RSVP status'),
  handleValidation,
];

// ─────────────────────────────────────────────────────────────────────────────
// SUPPORT TICKET VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────
const validateCreateTicket = [
  body('subject').trim().notEmpty().withMessage('Subject is required').isLength({ max: 200 }).withMessage('Subject too long'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ min: 20, max: 2000 }).withMessage('Description must be 20-2000 characters'),
  body('category').optional().isIn(['payment', 'booking', 'vendor', 'account', 'bug', 'feature_request', 'other']).withMessage('Invalid category'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  handleValidation,
];

// ─────────────────────────────────────────────────────────────────────────────
// COUPON VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────
const validateCoupon = [
  body('code').trim().notEmpty().withMessage('Coupon code is required').toUpperCase(),
  body('orderAmount').optional().isNumeric().withMessage('Order amount must be a number'),
  handleValidation,
];

const validateCreateCoupon = [
  body('code').trim().notEmpty().toUpperCase().isLength({ min: 4, max: 20 }).withMessage('Code must be 4-20 characters').matches(/^[A-Z0-9]+$/).withMessage('Code must be alphanumeric uppercase'),
  body('discountType').isIn(['percentage', 'fixed']).withMessage('Discount type must be percentage or fixed'),
  body('discountValue').isNumeric().withMessage('Discount value required').isFloat({ min: 0 }).withMessage('Must be positive'),
  body('validFrom').isISO8601().withMessage('Valid from date required'),
  body('validUntil').isISO8601().withMessage('Valid until date required')
    .custom((v, { req }) => new Date(v) > new Date(req.body.validFrom)).withMessage('Valid until must be after valid from'),
  handleValidation,
];

// ─────────────────────────────────────────────────────────────────────────────
// PARAM VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────
const validateObjectId = (paramName = 'id') => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName}`),
  handleValidation,
];

module.exports = {
  handleValidation,
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateCreateWedding,
  validateCreateBooking,
  validateCreateReview,
  validateAddGuest,
  validateCreateTicket,
  validateCoupon,
  validateCreateCoupon,
  validateObjectId,
};
