const mongoose = require('mongoose');
const { PAYMENT_STATUS } = require('../constants/paymentStatus');

const paymentSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    gateway: { type: String, enum: ['razorpay', 'stripe', 'manual'], required: true },
    // Razorpay specific
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    // Stripe specific
    stripePaymentIntentId: { type: String },
    stripeChargeId: { type: String },
    // Common
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    paymentMethod: { type: String }, // card, upi, netbanking, etc.
    paymentType: {
      type: String,
      enum: ['advance', 'full', 'partial', 'remaining'],
      default: 'advance',
    },
    // Refund
    refundStatus: {
      type: String,
      enum: ['none', 'partial', 'full', 'failed'],
      default: 'none',
    },
    refundAmount: { type: Number, default: 0 },
    refundId: { type: String },
    refundedAt: { type: Date },
    refundReason: { type: String },
    // Fee breakdown
    platformFee: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    vendorPayout: { type: Number, default: 0 },
    // Invoice
    invoiceNumber: { type: String, unique: true, sparse: true },
    invoiceUrl: { type: String },
    receiptUrl: { type: String },
    paidAt: { type: Date },
    notes: { type: String },
  },
  { timestamps: true }
);

paymentSchema.index({ bookingId: 1 });
paymentSchema.index({ userId: 1 });
paymentSchema.index({ razorpayOrderId: 1 });
paymentSchema.index({ status: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
