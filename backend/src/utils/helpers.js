const crypto = require('crypto');
const slugify = require('slugify');

/**
 * Generate a random alphanumeric string
 */
const randomString = (length = 8) => {
  return crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length);
};

/**
 * Generate a URL-friendly slug
 */
const generateSlug = (text, suffix = '') => {
  const base = slugify(text, { lower: true, strict: true, trim: true });
  return suffix ? `${base}-${suffix}` : base;
};

/**
 * Format date to readable string
 */
const formatDate = (date, locale = 'en-IN') => {
  if (!date) return '';
  return new Date(date).toLocaleDateString(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

/**
 * Calculate days difference between two dates
 */
const getDaysDifference = (date1, date2 = new Date()) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = d1 - d2;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Truncate text to a specified length
 */
const truncateText = (text, length = 100) => {
  if (!text || text.length <= length) return text;
  return text.substring(0, length) + '...';
};

/**
 * Format currency
 */
const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount);
};

/**
 * Calculate percentage
 */
const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return Math.round((value / total) * 100);
};

/**
 * Parse CSV row to object
 */
const parseCSVRow = (headers, row) => {
  const obj = {};
  headers.forEach((header, idx) => {
    obj[header.trim()] = row[idx] ? row[idx].trim() : '';
  });
  return obj;
};

/**
 * Generate invoice number
 */
const generateInvoiceNumber = () => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = randomString(4).toUpperCase();
  return `WP${year}${month}${random}`;
};

/**
 * Generate chat room ID from two user IDs (sorted for consistency)
 */
const generateChatRoomId = (userId1, userId2) => {
  const ids = [userId1.toString(), userId2.toString()].sort();
  return `chat_${ids[0]}_${ids[1]}`;
};

/**
 * Check if a date is in the past
 */
const isPastDate = (date) => {
  return new Date(date) < new Date();
};

/**
 * Sleep utility for async operations
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sanitize HTML to plain text
 */
const stripHtml = (html) => {
  return html ? html.replace(/<[^>]*>/g, '').trim() : '';
};

/**
 * Deep merge two objects
 */
const deepMerge = (target, source) => {
  const output = { ...target };
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach((key) => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          output[key] = source[key];
        } else {
          output[key] = deepMerge(target[key], source[key]);
        }
      } else {
        output[key] = source[key];
      }
    });
  }
  return output;
};

const isObject = (item) => item && typeof item === 'object' && !Array.isArray(item);

module.exports = {
  randomString,
  generateSlug,
  formatDate,
  getDaysDifference,
  truncateText,
  formatCurrency,
  calculatePercentage,
  parseCSVRow,
  generateInvoiceNumber,
  generateChatRoomId,
  isPastDate,
  sleep,
  stripHtml,
  deepMerge,
};
