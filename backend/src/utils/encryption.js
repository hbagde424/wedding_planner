const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16; // AES block size
const ENCODING = 'hex';

const getKey = () => {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) return crypto.randomBytes(32); // fallback (not persistent)
  // Ensure exactly 32 bytes
  return Buffer.from(key.padEnd(32, '0').slice(0, 32), 'utf8');
};

/**
 * Encrypt a string
 * @param {string} text - Plain text to encrypt
 * @returns {string} - IV:encrypted hex string
 */
const encrypt = (text) => {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
    return `${iv.toString(ENCODING)}:${encrypted.toString(ENCODING)}`;
  } catch (e) {
    throw new Error(`Encryption failed: ${e.message}`);
  }
};

/**
 * Decrypt an encrypted string
 * @param {string} encryptedText - IV:encrypted hex string
 * @returns {string} - Decrypted plain text
 */
const decrypt = (encryptedText) => {
  try {
    const [ivHex, encryptedHex] = String(encryptedText).split(':');
    if (!ivHex || !encryptedHex) throw new Error('Invalid encrypted text format');
    const iv = Buffer.from(ivHex, ENCODING);
    const encryptedBuffer = Buffer.from(encryptedHex, ENCODING);
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
    const decrypted = Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
    return decrypted.toString('utf8');
  } catch (e) {
    throw new Error(`Decryption failed: ${e.message}`);
  }
};

/**
 * Hash a string using SHA-256 (non-reversible, for tokens)
 */
const hashSHA256 = (data) => {
  return crypto.createHash('sha256').update(String(data)).digest('hex');
};

/**
 * Hash with HMAC-SHA256 (for webhook signature verification)
 */
const hmacSHA256 = (data, secret) => {
  return crypto.createHmac('sha256', secret).update(String(data)).digest('hex');
};

/**
 * Generate a cryptographically secure random token
 */
const generateSecureToken = (bytes = 32) => {
  return crypto.randomBytes(bytes).toString('hex');
};

/**
 * Generate a numeric OTP
 * @param {number} length - OTP length (default 6)
 */
const generateOTP = (length = 6) => {
  const max = Math.pow(10, length);
  const min = Math.pow(10, length - 1);
  return String(Math.floor(min + Math.random() * (max - min)));
};

/**
 * Compare a plain text value to a previously hashed value
 */
const compareHash = (plain, hash) => {
  return hashSHA256(plain) === hash;
};

/**
 * Mask sensitive data (e.g., for logs)
 * Shows first 2 and last 2 chars, rest as *
 */
const maskSensitive = (value, showChars = 2) => {
  if (!value) return '';
  const str = String(value);
  if (str.length <= showChars * 2) return '*'.repeat(str.length);
  return `${str.slice(0, showChars)}${'*'.repeat(str.length - showChars * 2)}${str.slice(-showChars)}`;
};

module.exports = {
  encrypt,
  decrypt,
  hashSHA256,
  hmacSHA256,
  generateSecureToken,
  generateOTP,
  compareHash,
  maskSensitive,
};
