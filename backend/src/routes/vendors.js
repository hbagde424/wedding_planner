const express = require('express');
const router = express.Router();
const {
  createVendorProfile, getAllVendors, getVendorById, updateVendorProfile,
  uploadPortfolio, updateAvailability, getMyVendorProfile,
} = require('../controllers/vendorController');
const { protect, optionalAuth } = require('../middleware/auth');
const { vendorOrAdmin } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');
const { cachePublic } = require('../middleware/cache');
const { uploadMultiple, uploadSingle } = require('../config/multer');

// Public
router.get('/', optionalAuth, cachePublic, paginate, getAllVendors);
router.get('/public/:id', cachePublic, getVendorById);

// Protected
router.use(protect);
router.get('/me', getMyVendorProfile);
router.post('/', vendorOrAdmin, createVendorProfile);
router.put('/:id', updateVendorProfile);
router.post('/portfolio', vendorOrAdmin, uploadMultiple.array('photos', 20), uploadPortfolio);
router.put('/availability', vendorOrAdmin, updateAvailability);

module.exports = router;
