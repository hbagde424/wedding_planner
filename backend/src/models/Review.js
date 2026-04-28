const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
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
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
    },
    // Overall rating
    rating: {
      type: Number,
      required: true,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    // Category ratings
    qualityRating: { type: Number, min: 1, max: 5 },
    punctualityRating: { type: Number, min: 1, max: 5 },
    valueRating: { type: Number, min: 1, max: 5 },
    communicationRating: { type: Number, min: 1, max: 5 },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      minlength: [20, 'Review must be at least 20 characters'],
      maxlength: [2000, 'Review cannot exceed 2000 characters'],
    },
    images: [
      {
        url: String,
        publicId: String,
      },
    ],
    isVerified: { type: Boolean, default: true }, // verified if came from actual booking
    isVisible: { type: Boolean, default: true },
    isFlagged: { type: Boolean, default: false },
    flagReason: { type: String },
    reply: {
      content: String,
      repliedAt: Date,
    },
    helpfulCount: { type: Number, default: 0 },
    helpfulVotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    editedAt: { type: Date },
  },
  { timestamps: true }
);

reviewSchema.index({ vendorId: 1, createdAt: -1 });
reviewSchema.index({ clientId: 1 });

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
