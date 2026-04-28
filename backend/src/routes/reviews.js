const express = require('express');
const router = express.Router();
const { createReview, getReviewsByVendor, replyToReview, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { paginate } = require('../middleware/pagination');

router.get('/vendor/:vendorId', paginate, getReviewsByVendor);
router.use(protect);
router.post('/', createReview);
router.post('/:id/reply', replyToReview);
router.delete('/:id', deleteReview);

module.exports = router;
