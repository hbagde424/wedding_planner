const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, getPaymentHistory, refundPayment, webhookHandler } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roleCheck');

// Webhook (no auth - Razorpay calls this)
router.post('/webhook', webhookHandler);

router.use(protect);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);
router.post('/refund', adminOnly, refundPayment);

module.exports = router;
