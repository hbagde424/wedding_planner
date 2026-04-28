const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { USER_ROLES } = require('../constants/roles');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[+]?[\d\s\-()]{7,15}$/, 'Please provide a valid phone number'],
    },
    password: {
      type: String,
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.CLIENT,
    },
    profileImage: {
      type: String,
      default: null,
    },
    googleId: { type: String, select: false },
    facebookId: { type: String, select: false },
    appleId: { type: String, select: false },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    suspendReason: { type: String },
    address: {
      street: String,
      city: String,
      state: String,
      country: { type: String, default: 'India' },
      pincode: String,
    },
    preferences: {
      language: { type: String, default: 'en' },
      currency: { type: String, default: 'INR' },
      darkMode: { type: Boolean, default: false },
      notifications: {
        email: { type: Boolean, default: true },
        sms: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
        inApp: { type: Boolean, default: true },
      },
    },
    // OTP for phone/email verification
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },
    // Email verification
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpiry: { type: Date, select: false },
    // Password reset
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpiry: { type: Date, select: false },
    // Password history (last 3 passwords)
    passwordHistory: { type: [String], select: false, default: [] },
    // Login tracking
    lastLogin: { type: Date },
    lastLoginDevice: { type: String },
    lastLoginIP: { type: String },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    // Referral
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Push notification subscription
    pushSubscription: { type: Object },
    // Refresh tokens (for multiple device support)
    refreshTokens: { type: [String], select: false, default: [] },
    // Soft delete
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });

// Virtual for account lock status
userSchema.virtual('isLocked').get(function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save: hash password
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(this.password, salt);

    // Keep password history (last 3)
    if (this.passwordHistory) {
      this.passwordHistory = [hashed, ...this.passwordHistory].slice(0, 3);
    }

    this.password = hashed;
    next();
  } catch (err) {
    next(err);
  }
});

// Pre-save: generate referral code
userSchema.pre('save', async function (next) {
  if (!this.referralCode && this.isNew) {
    const { randomString } = require('../utils/helpers');
    this.referralCode = randomString(8).toUpperCase();
  }
  next();
});

// Instance method: compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Instance method: increment login attempts
userSchema.methods.incLoginAttempts = async function () {
  // If lock expired, restart count
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 },
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };

  // Lock after 5 attempts for 15 minutes
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: new Date(Date.now() + 15 * 60 * 1000) };
  }

  return this.updateOne(updates);
};

// Instance method: check if password was used before
userSchema.methods.isPasswordInHistory = async function (candidatePassword) {
  if (!this.passwordHistory || this.passwordHistory.length === 0) return false;
  for (const oldPassword of this.passwordHistory) {
    const match = await bcrypt.compare(candidatePassword, oldPassword);
    if (match) return true;
  }
  return false;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
