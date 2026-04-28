const express = require('express');
const router = express.Router();
const {
  getWeddingOverview, getExpenseReport, getGuestReport,
  getPlatformAnalytics, getVendorEarningsReport,
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { adminOnly, vendorOrAdmin } = require('../middleware/roleCheck');

router.use(protect);

// Wedding reports (client & admin)
router.get('/wedding/:id/overview', getWeddingOverview);
router.get('/wedding/:id/expenses', getExpenseReport);
router.get('/wedding/:id/guests', getGuestReport);

// Vendor earnings report
router.get('/vendor/earnings', vendorOrAdmin, getVendorEarningsReport);

// Platform analytics (admin only)
router.get('/platform-analytics', adminOnly, getPlatformAnalytics);

module.exports = router;
