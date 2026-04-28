const express = require('express');
const router = express.Router();
const {
  createBooking, getClientBookings, getVendorBookings,
  updateBookingStatus, cancelBooking, getBookingById,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');
const { clientOrAdmin, vendorOrAdmin } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');

router.use(protect);

router.post('/', clientOrAdmin, createBooking);
router.get('/client', clientOrAdmin, paginate, getClientBookings);
router.get('/vendor', vendorOrAdmin, paginate, getVendorBookings);
router.get('/:id', getBookingById);
router.put('/:id/status', vendorOrAdmin, updateBookingStatus);
router.delete('/:id/cancel', cancelBooking);

module.exports = router;
