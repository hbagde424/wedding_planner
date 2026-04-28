/**
 * smsSender.js
 * Thin wrapper around smsService for backward compatibility
 * All logic has been moved to services/smsService.js
 */
const smsService = require('../services/smsService');

module.exports = smsService;
