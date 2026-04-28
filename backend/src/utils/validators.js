/**
 * Custom validation functions for WedPerfect
 * Includes Indian-specific validation (phone, GST, PAN, Aadhaar, etc.)
 */

/**
 * Validate Indian mobile phone number
 * Accepts: 10 digits starting with 6-9, or with +91/91 prefix
 */
const isValidPhone = (phone) => {
  if (!phone) return false;
  const cleaned = String(phone).replace(/[\s\-().]/g, '');
  return /^(\+91|91)?[6-9]\d{9}$/.test(cleaned);
};

/**
 * Validate email address
 */
const isValidEmail = (email) => {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());
};

/**
 * Validate GST number (India)
 * Format: 2 digits + 5 alpha + 4 digits + 1 alpha + 1 alpha/digit + Z + check digit
 */
const isValidGST = (gst) => {
  if (!gst) return false;
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(String(gst).toUpperCase());
};

/**
 * Validate PAN number (India)
 * Format: 5 alpha + 4 digits + 1 alpha
 */
const isValidPAN = (pan) => {
  if (!pan) return false;
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(String(pan).toUpperCase());
};

/**
 * Validate Aadhaar number (India)
 * 12 digits, first digit not 0 or 1
 */
const isValidAadhaar = (aadhaar) => {
  if (!aadhaar) return false;
  const cleaned = String(aadhaar).replace(/\s/g, '');
  return /^[2-9]\d{11}$/.test(cleaned);
};

/**
 * Validate IFSC code (India)
 * Format: 4 alpha + 0 + 6 alphanumeric
 */
const isValidIFSC = (ifsc) => {
  if (!ifsc) return false;
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(String(ifsc).toUpperCase());
};

/**
 * Validate Indian pincode
 */
const isValidPincode = (pincode) => {
  if (!pincode) return false;
  return /^[1-9][0-9]{5}$/.test(String(pincode));
};

/**
 * Validate password strength
 * Rules: min 8 chars, at least 1 uppercase, 1 lowercase, 1 number, 1 special char
 */
const isStrongPassword = (password) => {
  if (!password || password.length < 8) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return hasUpper && hasLower && hasNumber && hasSpecial;
};

/**
 * Get password strength score (0-4) and label
 */
const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: 'None' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*]/.test(password)) score++;
  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  return { score, label: labels[score] };
};

/**
 * Validate URL
 */
const isValidURL = (url) => {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate date is in the future
 */
const isFutureDate = (date) => {
  if (!date) return false;
  return new Date(date) > new Date();
};

/**
 * Validate date range (start before end)
 */
const isValidDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return false;
  return new Date(startDate) < new Date(endDate);
};

/**
 * Validate Indian bank account number
 * 9-18 digits
 */
const isValidBankAccount = (accountNumber) => {
  if (!accountNumber) return false;
  const cleaned = String(accountNumber).replace(/\s/g, '');
  return /^\d{9,18}$/.test(cleaned);
};

/**
 * Validate coupon code format
 * Uppercase alphanumeric, 4-20 chars
 */
const isValidCouponCode = (code) => {
  if (!code) return false;
  return /^[A-Z0-9]{4,20}$/.test(String(code).toUpperCase());
};

/**
 * Sanitize phone number to standard format (+91XXXXXXXXXX)
 */
const sanitizePhone = (phone) => {
  if (!phone) return null;
  const cleaned = String(phone).replace(/[\s\-().]/g, '');
  if (cleaned.startsWith('+91')) return cleaned;
  if (cleaned.startsWith('91') && cleaned.length === 12) return `+${cleaned}`;
  if (cleaned.length === 10) return `+91${cleaned}`;
  return cleaned;
};

/**
 * Validate file type
 */
const isAllowedFileType = (mimetype, allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']) => {
  return allowedTypes.includes(mimetype);
};

/**
 * Validate file size (in bytes)
 */
const isAllowedFileSize = (sizeBytes, maxMB = 10) => {
  return sizeBytes <= maxMB * 1024 * 1024;
};

/**
 * Validate amount (positive number, not more than 100 crore)
 */
const isValidAmount = (amount) => {
  const num = Number(amount);
  return !isNaN(num) && num > 0 && num <= 1000000000; // 100 crore
};

/**
 * Validate MongoDB ObjectId
 */
const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(String(id));
};

module.exports = {
  isValidPhone,
  isValidEmail,
  isValidGST,
  isValidPAN,
  isValidAadhaar,
  isValidIFSC,
  isValidPincode,
  isStrongPassword,
  getPasswordStrength,
  isValidURL,
  isFutureDate,
  isValidDateRange,
  isValidBankAccount,
  isValidCouponCode,
  sanitizePhone,
  isAllowedFileType,
  isAllowedFileSize,
  isValidAmount,
  isValidObjectId,
};
