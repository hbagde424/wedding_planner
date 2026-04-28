const getRazorpay = require('../config/razorpay');
const getStripe = require('../config/stripe');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Vendor = require('../models/Vendor');
const emailService = require('../services/emailService');
const { PAYMENT_STATUS } = require('../constants/paymentStatus');
const { generateInvoiceNumber } = require('../utils/helpers');
const crypto = require('crypto');

/**
 * @desc  Create Razorpay order
 * @route POST /api/payments/create-order
 * @access Private (Client)
 */
const createOrder = async (req, res, next) => {
  try {
    const { bookingId, gateway = 'razorpay', currency = 'INR' } = req.body;

    const booking = await Booking.findById(bookingId).populate('vendorId');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const amountToPay = booking.advanceAmount || booking.totalAmount;

    if (gateway === 'razorpay') {
      const razorpay = getRazorpay();
      if (!razorpay) return res.status(503).json({ success: false, message: 'Payment gateway not configured' });

      const order = await razorpay.orders.create({
        amount: amountToPay * 100, // paise
        currency,
        receipt: `booking_${bookingId}`,
        notes: {
          bookingId,
          userId: req.user._id.toString(),
        },
      });

      // Create pending payment record
      const payment = await Payment.create({
        bookingId,
        userId: req.user._id,
        vendorId: booking.vendorId._id,
        amount: amountToPay,
        currency,
        gateway: 'razorpay',
        razorpayOrderId: order.id,
        status: PAYMENT_STATUS.PENDING,
        paymentType: 'advance',
        platformFee: booking.platformFee,
        gstAmount: booking.gstAmount,
        vendorPayout: amountToPay - booking.platformFee,
        invoiceNumber: generateInvoiceNumber(),
      });

      res.status(200).json({
        success: true,
        data: {
          orderId: order.id,
          amount: amountToPay,
          currency,
          paymentId: payment._id,
          key: process.env.RAZORPAY_KEY_ID,
        },
      });
    } else if (gateway === 'stripe') {
      const stripe = getStripe();
      if (!stripe) return res.status(503).json({ success: false, message: 'Stripe not configured' });

      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountToPay * 100, // cents
        currency: (currency || 'usd').toLowerCase(),
        metadata: { bookingId, userId: req.user._id.toString() },
      });

      const payment = await Payment.create({
        bookingId,
        userId: req.user._id,
        vendorId: booking.vendorId._id,
        amount: amountToPay,
        currency,
        gateway: 'stripe',
        stripePaymentIntentId: paymentIntent.id,
        status: PAYMENT_STATUS.PENDING,
        invoiceNumber: generateInvoiceNumber(),
      });

      res.status(200).json({
        success: true,
        data: {
          clientSecret: paymentIntent.client_secret,
          paymentId: payment._id,
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Verify Razorpay payment
 * @route POST /api/payments/verify
 * @access Private
 */
const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body;

    // Verify signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Payment.findByIdAndUpdate(paymentId, { status: PAYMENT_STATUS.FAILED });
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    // Update payment record
    const payment = await Payment.findByIdAndUpdate(
      paymentId,
      {
        $set: {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          status: PAYMENT_STATUS.SUCCESS,
          paidAt: new Date(),
        },
      },
      { new: true }
    ).populate('bookingId').populate('vendorId', 'businessName');

    // Update booking payment status
    await Booking.findByIdAndUpdate(payment.bookingId._id, {
      $set: {
        advancePaid: payment.amount,
        paymentStatus: 'partial',
      },
    });

    // Update vendor earnings
    await Vendor.findByIdAndUpdate(payment.vendorId._id, {
      $inc: { pendingPayout: payment.vendorPayout || payment.amount },
    });

    // Send receipt
    try {
      const user = await require('../models/User').findById(req.user._id);
      await emailService.sendPaymentReceiptEmail(user, payment, payment.bookingId, payment.vendorId);
    } catch (e) {}

    res.status(200).json({
      success: true,
      message: 'Payment successful!',
      data: { payment },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get payment history
 * @route GET /api/payments/history
 * @access Private
 */
const getPaymentHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const query = req.user.role === 'admin'
      ? {}
      : { userId: req.user._id };

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('bookingId', 'serviceType eventDate')
        .populate('vendorId', 'businessName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Payment.countDocuments(query),
    ]);

    res.status(200).json({ success: true, data: { payments, total, page: Number(page) } });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Process refund
 * @route POST /api/payments/refund
 * @access Private (Admin)
 */
const refundPayment = async (req, res, next) => {
  try {
    const { paymentId, amount, reason } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (payment.status !== PAYMENT_STATUS.SUCCESS) {
      return res.status(400).json({ success: false, message: 'Only successful payments can be refunded' });
    }

    const refundAmount = amount || payment.amount;

    if (payment.gateway === 'razorpay') {
      const razorpay = getRazorpay();
      const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
        amount: refundAmount * 100,
        notes: { reason },
      });

      await payment.updateOne({
        $set: {
          refundStatus: refundAmount >= payment.amount ? 'full' : 'partial',
          refundAmount,
          refundId: refund.id,
          refundedAt: new Date(),
          refundReason: reason,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: `Refund of ₹${refundAmount} initiated. Will reflect in 3-7 business days.`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Razorpay webhook handler
 * @route POST /api/payments/webhook
 * @access Public (Razorpay)
 */
const webhookHandler = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const { event, payload } = req.body;

    if (event === 'payment.failed') {
      const orderId = payload.payment.entity.order_id;
      await Payment.findOneAndUpdate(
        { razorpayOrderId: orderId },
        { status: PAYMENT_STATUS.FAILED }
      );
    }

    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, verifyPayment, getPaymentHistory, refundPayment, webhookHandler };
