const express = require('express');
const router = express.Router();
const {
  validateCoupon, applyCoupon, getAllCoupons, createCoupon, updateCoupon, deleteCoupon,
} = require('../controllers/couponController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');

router.use(protect);

// Any authenticated user
router.post('/validate', validateCoupon);
router.post('/apply', applyCoupon);

// Admin only
router.get('/', adminOnly, paginate, getAllCoupons);
router.post('/', adminOnly, createCoupon);
router.put('/:id', adminOnly, updateCoupon);
router.delete('/:id', adminOnly, deleteCoupon);

module.exports = router;
