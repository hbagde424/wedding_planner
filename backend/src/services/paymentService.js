const crypto = require('crypto');

// ─── Razorpay ───────────────────────────────────────────────────────────────
let razorpay = null;
try {
  const Razorpay = require('razorpay');
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
} catch (e) { /* razorpay not installed or key missing */ }

// ─── Stripe ─────────────────────────────────────────────────────────────────
let stripe = null;
try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
} catch (e) { /* stripe not installed */ }

// ────────────────────────────────────────────────────────────────────────────
// RAZORPAY METHODS
// ────────────────────────────────────────────────────────────────────────────

/**
 * Create Razorpay order
 * @param {number} amount - Amount in INR (will be converted to paise)
 * @param {string} currency - Default 'INR'
 * @param {string} receipt - Unique receipt ID
 * @param {object} notes - Additional notes
 */
const createRazorpayOrder = async (amount, currency = 'INR', receipt, notes = {}) => {
  if (!razorpay) throw new Error('Razorpay is not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');

  const order = await razorpay.orders.create({
    amount: Math.round(amount * 100), // paise
    currency,
    receipt: receipt || `WP_${Date.now()}`,
    notes,
  });

  return order;
};

/**
 * Verify Razorpay payment signature
 */
const verifyRazorpaySignature = (orderId, paymentId, signature) => {
  if (!process.env.RAZORPAY_KEY_SECRET) throw new Error('Razorpay secret not configured');
  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return generatedSignature === signature;
};

/**
 * Fetch Razorpay payment details
 */
const getRazorpayPayment = async (paymentId) => {
  if (!razorpay) throw new Error('Razorpay not configured');
  return razorpay.payments.fetch(paymentId);
};

/**
 * Refund via Razorpay
 * @param {string} paymentId
 * @param {number} amount - Amount in INR (optional, full refund if omitted)
 * @param {string} notes
 */
const createRazorpayRefund = async (paymentId, amount = null, notes = {}) => {
  if (!razorpay) throw new Error('Razorpay not configured');
  const refundData = { notes };
  if (amount) refundData.amount = Math.round(amount * 100);
  return razorpay.payments.refund(paymentId, refundData);
};

// ────────────────────────────────────────────────────────────────────────────
// STRIPE METHODS
// ────────────────────────────────────────────────────────────────────────────

/**
 * Create Stripe Payment Intent
 */
const createStripePaymentIntent = async (amount, currency = 'inr', metadata = {}) => {
  if (!stripe) throw new Error('Stripe is not configured. Please set STRIPE_SECRET_KEY.');
  return stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency,
    metadata,
    automatic_payment_methods: { enabled: true },
  });
};

/**
 * Retrieve Stripe Payment Intent
 */
const retrieveStripePaymentIntent = async (paymentIntentId) => {
  if (!stripe) throw new Error('Stripe not configured');
  return stripe.paymentIntents.retrieve(paymentIntentId);
};

/**
 * Create Stripe Refund
 */
const createStripeRefund = async (paymentIntentId, amount = null, reason = 'requested_by_customer') => {
  if (!stripe) throw new Error('Stripe not configured');
  const refundData = { payment_intent: paymentIntentId, reason };
  if (amount) refundData.amount = Math.round(amount * 100);
  return stripe.refunds.create(refundData);
};

/**
 * Construct Stripe webhook event (for webhook handler)
 */
const constructStripeWebhookEvent = (payload, signature) => {
  if (!stripe) throw new Error('Stripe not configured');
  return stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET);
};

// ────────────────────────────────────────────────────────────────────────────
// COMMISSION CALCULATOR
// ────────────────────────────────────────────────────────────────────────────

/**
 * Calculate platform commission and vendor payout
 * @param {number} totalAmount
 * @param {number} commissionRate - percentage (default 10%)
 */
const calculateCommission = (totalAmount, commissionRate = 10) => {
  const platformFee = Math.round(totalAmount * (commissionRate / 100));
  const gst = Math.round(platformFee * 0.18); // 18% GST on platform fee
  const vendorAmount = totalAmount - platformFee;
  return { totalAmount, platformFee, gst, vendorAmount, commissionRate };
};

module.exports = {
  // Razorpay
  createRazorpayOrder,
  verifyRazorpaySignature,
  getRazorpayPayment,
  createRazorpayRefund,
  // Stripe
  createStripePaymentIntent,
  retrieveStripePaymentIntent,
  createStripeRefund,
  constructStripeWebhookEvent,
  // Utils
  calculateCommission,
};
