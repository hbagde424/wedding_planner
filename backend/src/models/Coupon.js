const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Coupon code is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  description: { type: String },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true,
    default: 'percentage',
  },
  discountValue: { type: Number, required: true, min: 0 },
  maxDiscountAmount: { type: Number }, // cap for percentage discounts
  minOrderAmount: { type: Number, default: 0 }, // minimum booking amount
  // Usage
  usageLimit: { type: Number, default: null }, // null = unlimited
  usedCount: { type: Number, default: 0 },
  perUserLimit: { type: Number, default: 1 },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // Validity
  validFrom: { type: Date, required: true, default: Date.now },
  validUntil: { type: Date, required: true },
  // Targeting
  applicableFor: {
    type: String,
    enum: ['all', 'new_users', 'specific_users', 'specific_vendors'],
    default: 'all',
  },
  targetUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  targetVendors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' }],
  applicableCategories: [String], // vendor categories
  // Status
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Virtuals
couponSchema.virtual('isExpired').get(function () {
  return new Date() > this.validUntil;
});

couponSchema.virtual('isFullyUsed').get(function () {
  return this.usageLimit !== null && this.usedCount >= this.usageLimit;
});

couponSchema.virtual('isValid').get(function () {
  return this.isActive && !this.isExpired && !this.isFullyUsed;
});

couponSchema.set('toJSON', { virtuals: true });

const Coupon = mongoose.model('Coupon', couponSchema);
module.exports = Coupon;
