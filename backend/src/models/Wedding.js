const mongoose = require('mongoose');
const { WEDDING_STATUS } = require('../constants/weddingStatus');

const timelineEventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: { type: Date, required: true },
  startTime: { type: String },
  endTime: { type: String },
  venue: { type: String },
  description: { type: String },
  type: {
    type: String,
    enum: ['Mehendi', 'Sangeet', 'Haldi', 'Wedding', 'Reception', 'Engagement', 'Custom'],
    default: 'Custom',
  },
  vendors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' }],
  isCompleted: { type: Boolean, default: false },
  color: { type: String, default: '#FF6B6B' },
  order: { type: Number, default: 0 },
});

const weddingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Wedding title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    coPlanner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    groomName: { type: String, trim: true },
    brideName: { type: String, trim: true },
    partner1Name: { type: String, trim: true },
    partner2Name: { type: String, trim: true },
    weddingDate: {
      type: Date,
      required: [true, 'Wedding date is required'],
    },
    expectedGuestCount: {
      type: Number,
      min: [1, 'Guest count must be at least 1'],
      max: [5000, 'Guest count cannot exceed 5000'],
      default: 100,
    },
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: [10000, 'Budget must be at least ₹10,000'],
    },
    actualBudget: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    weddingType: {
      type: String,
      enum: ['Religious', 'Court Marriage', 'Destination', 'Theme-based', 'Civil', 'Other'],
      default: 'Religious',
    },
    weddingStyle: {
      type: String,
      enum: ['North Indian', 'South Indian', 'Christian', 'Muslim', 'Punjabi', 'Bengali', 'Other'],
    },
    location: {
      venue: String,
      address: String,
      city: { type: String, index: true },
      state: String,
      country: { type: String, default: 'India' },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    status: {
      type: String,
      enum: Object.values(WEDDING_STATUS),
      default: WEDDING_STATUS.PLANNING,
      index: true,
    },
    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
    timeline: [timelineEventSchema],
    photos: [
      {
        url: String,
        publicId: String,
        caption: String,
        isEngagement: { type: Boolean, default: false },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    // Wedding website settings
    websiteEnabled: { type: Boolean, default: false },
    websiteSlug: { type: String, unique: true, sparse: true },
    websiteTheme: { type: String, default: 'classic' },
    websiteData: { type: Object },
    websitePassword: { type: String },
    isPasswordProtected: { type: Boolean, default: false },
    // Gift registry
    giftRegistry: [
      {
        name: String,
        url: String,
        platform: String,
      },
    ],
    notes: { type: String, maxlength: 2000 },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
weddingSchema.index({ userId: 1, status: 1 });
weddingSchema.index({ weddingDate: 1 });
weddingSchema.index({ websiteSlug: 1 });

// Virtual: days until wedding
weddingSchema.virtual('daysUntilWedding').get(function () {
  if (!this.weddingDate) return null;
  const today = new Date();
  const wedding = new Date(this.weddingDate);
  const diffTime = wedding - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual: budget utilization
weddingSchema.virtual('budgetUtilization').get(function () {
  if (!this.budget || this.budget === 0) return 0;
  return Math.round((this.actualBudget / this.budget) * 100);
});

const Wedding = mongoose.model('Wedding', weddingSchema);

module.exports = Wedding;
