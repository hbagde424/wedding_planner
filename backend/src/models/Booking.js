const mongoose = require('mongoose');
const { BOOKING_STATUS } = require('../constants/bookingStatus');

const bookingSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
      index: true,
    },
    weddingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wedding',
      required: true,
      index: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    packageId: { type: String },
    serviceType: { type: String, required: true },
    eventDate: { type: Date, required: true },
    eventTime: { type: String },
    venue: { type: String },
    amount: {
      type: Number,
      required: true,
      min: [0, 'Amount cannot be negative'],
    },
    advanceAmount: { type: Number, default: 0 },
    advancePaid: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    platformFee: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.PENDING,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'partial', 'full', 'refunded', 'failed'],
      default: 'pending',
    },
    specialRequests: {
      type: String,
      maxlength: [500, 'Special requests cannot exceed 500 characters'],
    },
    rejectionReason: { type: String },
    cancellationReason: { type: String },
    cancelledBy: { type: String, enum: ['client', 'vendor', 'admin'] },
    cancelledAt: { type: Date },
    acceptedAt: { type: Date },
    completedAt: { type: Date },
    rescheduleHistory: [
      {
        requestedBy: { type: String, enum: ['client', 'vendor'] },
        oldDate: Date,
        newDate: Date,
        reason: String,
        status: { type: String, enum: ['pending', 'accepted', 'declined'] },
        requestedAt: { type: Date, default: Date.now },
      },
    ],
    contract: { url: String, publicId: String, signedAt: Date },
    internalNotes: { type: String },
    reviewRequested: { type: Boolean, default: false },
    reviewRequestedAt: { type: Date },
    isEscrowReleased: { type: Boolean, default: false },
    escrowReleasedAt: { type: Date },
    disputeRaised: { type: Boolean, default: false },
    disputeDetails: { type: String },
    disputeResolvedAt: { type: Date },
  },
  { timestamps: true }
);

bookingSchema.index({ vendorId: 1, status: 1 });
bookingSchema.index({ clientId: 1, status: 1 });
bookingSchema.index({ weddingId: 1 });
bookingSchema.index({ eventDate: 1 });
bookingSchema.index({ createdAt: -1 });

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
