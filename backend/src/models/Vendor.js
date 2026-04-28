const mongoose = require('mongoose');
const { VENDOR_CATEGORIES } = require('../constants/categories');

const servicePackageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  includes: [String],
  isPopular: { type: Boolean, default: false },
});

const availabilitySlotSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  isBlocked: { type: Boolean, default: false },
  reason: { type: String },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
});

const vendorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      minlength: [2, 'Business name must be at least 2 characters'],
      maxlength: [100, 'Business name cannot exceed 100 characters'],
    },
    slug: { type: String, unique: true, sparse: true },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: VENDOR_CATEGORIES,
    },
    subCategories: [String],
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [50, 'Description must be at least 50 characters'],
    },
    // Business details
    gstNumber: { type: String, trim: true },
    panNumber: { type: String, trim: true },
    yearEstablished: { type: Number },
    teamSize: { type: Number },
    languagesSpoken: [String],
    // Location
    location: {
      address: String,
      city: { type: String, required: true, index: true },
      state: String,
      country: { type: String, default: 'India' },
      pincode: String,
      coordinates: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number] }, // [lng, lat]
      },
    },
    // Contact
    contact: {
      phone: String,
      whatsapp: String,
      email: String,
      website: String,
      instagram: String,
      facebook: String,
    },
    // Pricing
    priceRange: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    packages: [servicePackageSchema],
    customQuote: { type: Boolean, default: true },
    // Media
    logo: { url: String, publicId: String },
    coverPhoto: { url: String, publicId: String },
    gallery: [
      {
        url: String,
        publicId: String,
        caption: String,
        weddingType: String,
        tags: [String],
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    portfolio: [
      {
        title: String,
        description: String,
        photos: [{ url: String, publicId: String }],
        weddingDate: Date,
        location: String,
        tags: [String],
        isFeatured: { type: Boolean, default: false },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    // Availability
    availability: [availabilitySlotSchema],
    bufferDays: { type: Number, default: 0 },
    maxBookingsPerDay: { type: Number, default: 1 },
    // Policies
    cancellationPolicy: { type: String },
    travelPolicy: {
      type: String,
      enum: ['local', 'outstation', 'both'],
      default: 'local',
    },
    paymentTerms: { type: String },
    advancePercentage: { type: Number, default: 30, min: 10, max: 100 },
    // Rating & Reviews
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    // Admin fields
    isApproved: { type: Boolean, default: false },
    approvedAt: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectionReason: { type: String },
    isFeatured: { type: Boolean, default: false },
    featuredUntil: { type: Date },
    commission: { type: Number, default: 10 }, // percentage
    // Documents (for verification)
    documents: {
      panCard: { url: String, publicId: String, verified: { type: Boolean, default: false } },
      gstCertificate: { url: String, publicId: String, verified: { type: Boolean, default: false } },
      businessProof: { url: String, publicId: String, verified: { type: Boolean, default: false } },
    },
    // Performance metrics
    responseTime: { type: Number, default: 24 }, // hours
    responseRate: { type: Number, default: 100 }, // percentage
    cancellationRate: { type: Number, default: 0 }, // percentage
    // Financial
    totalEarnings: { type: Number, default: 0 },
    pendingPayout: { type: Number, default: 0 },
    payoutDetails: {
      bankName: String,
      accountNumber: String,
      ifscCode: String,
      upiId: String,
      paypalEmail: String,
    },
    isOnVacation: { type: Boolean, default: false },
    vacationUntil: { type: Date },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Geospatial index for map queries
vendorSchema.index({ 'location.coordinates': '2dsphere' });
vendorSchema.index({ category: 1, 'location.city': 1 });
vendorSchema.index({ rating: -1 });
vendorSchema.index({ isApproved: 1, isDeleted: 1 });
vendorSchema.index({ businessName: 'text', description: 'text' });

const Vendor = mongoose.model('Vendor', vendorSchema);

module.exports = Vendor;
