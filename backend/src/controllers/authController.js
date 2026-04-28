const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, generateRandomToken, verifyRefreshToken } = require('../utils/generateToken');
const { ERROR_MESSAGES } = require('../constants/errorMessages');
const emailService = require('../services/emailService');
const logger = require('../config/logger');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * @desc  Register new user
 * @route POST /api/auth/register
 * @access Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, referralCode } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: ERROR_MESSAGES.EMAIL_IN_USE,
      });
    }

    // Handle referral
    let referredByUser = null;
    if (referralCode) {
      referredByUser = await User.findOne({ referralCode });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role === 'vendor' ? 'vendor' : 'client',
      referredBy: referredByUser?._id,
    });

    // Send email verification
    const verificationToken = generateRandomToken();
    user.emailVerificationToken = verificationToken;
    user.emailVerificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await user.save({ validateBeforeSave: false });

    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}&email=${email}`;

    try {
      await emailService.sendWelcomeEmail(user, verificationUrl);
    } catch (emailError) {
      logger.error(`Welcome email failed: ${emailError.message}`);
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token
    user.refreshTokens = [refreshToken];
    await user.save({ validateBeforeSave: false });

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Please check your email to verify.',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          profileImage: user.profileImage,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Login user
 * @route POST /api/auth/login
 * @access Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    // Find user with password
    const user = await User.findOne({ email, deletedAt: null }).select(
      '+password +loginAttempts +lockUntil +refreshTokens'
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: ERROR_MESSAGES.INVALID_CREDENTIALS,
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      const remainingMs = user.lockUntil - Date.now();
      const remainingMin = Math.ceil(remainingMs / (1000 * 60));
      return res.status(403).json({
        success: false,
        message: `Account locked. Try again in ${remainingMin} minutes.`,
        code: 'ACCOUNT_LOCKED',
      });
    }

    // Check if account is suspended
    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: user.suspendReason || ERROR_MESSAGES.ACCOUNT_SUSPENDED,
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await user.incLoginAttempts();
      const remainingAttempts = 5 - (user.loginAttempts + 1);
      return res.status(401).json({
        success: false,
        message: ERROR_MESSAGES.INVALID_CREDENTIALS,
        remainingAttempts: Math.max(0, remainingAttempts),
      });
    }

    // Reset login attempts on success
    await user.updateOne({ $set: { loginAttempts: 0 }, $unset: { lockUntil: 1 } });

    // Generate tokens
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshTokenExpiry = rememberMe ? '30d' : '7d';
    const refreshToken = generateRefreshToken(user._id);

    // Update refresh tokens (max 5 devices)
    const tokens = user.refreshTokens || [];
    tokens.push(refreshToken);
    if (tokens.length > 5) tokens.shift();

    await user.updateOne({
      $set: {
        refreshTokens: tokens,
        lastLogin: new Date(),
        lastLoginDevice: req.headers['user-agent'] || 'Unknown',
        lastLoginIP: req.ip,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          profileImage: user.profileImage,
          lastLogin: user.lastLogin,
          preferences: user.preferences,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Google OAuth login
 * @route POST /api/auth/google
 * @access Public
 */
const googleLogin = async (req, res, next) => {
  try {
    const { idToken, role } = req.body;

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { sub: googleId, email, name, picture } = ticket.getPayload();

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (!user) {
      user = await User.create({
        name,
        email,
        googleId,
        profileImage: picture,
        role: role === 'vendor' ? 'vendor' : 'client',
        isVerified: true,
      });
    } else if (!user.googleId) {
      user.googleId = googleId;
      if (!user.profileImage) user.profileImage = picture;
      await user.save({ validateBeforeSave: false });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    await user.updateOne({
      $push: { refreshTokens: refreshToken },
      $set: { lastLogin: new Date() },
    });

    res.status(200).json({
      success: true,
      message: 'Google login successful',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profileImage: user.profileImage,
          isVerified: user.isVerified,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Facebook login
 * @route POST /api/auth/facebook
 */
const facebookLogin = async (req, res, next) => {
  try {
    // Frontend handles FB SDK and sends accessToken/userId
    const { accessToken: fbToken, userId: fbId, role } = req.body;
    
    // In production, verify token with: https://graph.facebook.com/debug_token
    // and get user info with: https://graph.facebook.com/me?fields=name,email,picture
    
    // Stub implementation for now (accepting frontend data)
    let user = await User.findOne({ $or: [{ facebookId: fbId }, { email: req.body.email }] });
    
    if (!user) {
      user = await User.create({
        name: req.body.name,
        email: req.body.email,
        facebookId: fbId,
        role: role === 'vendor' ? 'vendor' : 'client',
        isVerified: true,
      });
    } else if (!user.facebookId) {
      user.facebookId = fbId;
      await user.save({ validateBeforeSave: false });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Facebook login successful',
      data: { user, accessToken, refreshToken },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Apple login
 * @route POST /api/auth/apple
 */
const appleLogin = async (req, res, next) => {
  try {
    const { identityToken, userIdentifier: appleId, role } = req.body;
    // Verify identityToken with Apple public keys
    
    let user = await User.findOne({ appleId });
    
    if (!user) {
      user = await User.create({
        name: req.body.name || 'Apple User',
        email: req.body.email, // Only provided on first login
        appleId,
        role: role === 'vendor' ? 'vendor' : 'client',
        isVerified: true,
      });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Apple login successful',
      data: { user, accessToken, refreshToken },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Verify email address
 * @route POST /api/auth/verify-email
 * @access Public
 */
const verifyEmail = async (req, res, next) => {
  try {
    const { token, email } = req.body;

    const user = await User.findOne({
      email,
      emailVerificationToken: token,
      emailVerificationExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification link',
      });
    }

    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpiry = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! You can now login.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Forgot password - send reset email
 * @route POST /api/auth/forgot-password
 * @access Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email, deletedAt: null });

    // Always return success to prevent user enumeration
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a reset link has been sent.',
      });
    }

    const resetToken = generateRandomToken();
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${email}`;

    try {
      await emailService.sendPasswordResetEmail(user, resetUrl);
    } catch (emailError) {
      logger.error(`Password reset email failed: ${emailError.message}`);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpiry = undefined;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        success: false,
        message: 'Failed to send reset email. Please try again.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Biometric Login (Fingerprint/FaceID)
 * @route POST /api/auth/biometric
 */
const biometricLogin = async (req, res, next) => {
  try {
    const { deviceId, signature, userId } = req.body;
    
    // In production, verify the cryptographic signature sent from mobile device
    // matched against a public key stored during biometric enrollment.
    
    const user = await User.findById(userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'User not found or inactive' });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Biometric login successful',
      data: { user, accessToken, refreshToken },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Reset password
 * @route POST /api/auth/reset-password
 * @access Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token, email, password } = req.body;

    const user = await User.findOne({
      email,
      resetPasswordToken: token,
      resetPasswordExpiry: { $gt: Date.now() },
    }).select('+passwordHistory');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset link',
      });
    }

    // Check password history
    const isInHistory = await user.isPasswordInHistory(password);
    if (isInHistory) {
      return res.status(400).json({
        success: false,
        message: 'Password cannot be the same as your last 3 passwords',
      });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    user.refreshTokens = []; // Logout all devices
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful. Please login with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Refresh access token
 * @route POST /api/auth/refresh-token
 * @access Public
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Refresh token required' });
    }

    const decoded = verifyRefreshToken(token);

    const user = await User.findById(decoded.id).select('+refreshTokens');

    if (!user || !user.refreshTokens.includes(token)) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const newAccessToken = generateAccessToken(user._id, user.role);
    const newRefreshToken = generateRefreshToken(user._id);

    // Rotate refresh token
    const updatedTokens = user.refreshTokens.filter((t) => t !== token);
    updatedTokens.push(newRefreshToken);

    await user.updateOne({ $set: { refreshTokens: updatedTokens } });

    res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Refresh token expired. Please login again.' });
    }
    next(error);
  }
};

/**
 * @desc  Logout user
 * @route POST /api/auth/logout
 * @access Private
 */
const logout = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;

    if (token && req.user) {
      await User.updateOne(
        { _id: req.user._id },
        { $pull: { refreshTokens: token } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Logout from all devices
 * @route POST /api/auth/logout-all
 * @access Private
 */
const logoutAll = async (req, res, next) => {
  try {
    await User.updateOne({ _id: req.user._id }, { $set: { refreshTokens: [] } });

    res.status(200).json({
      success: true,
      message: 'Logged out from all devices',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Change password (requires old password)
 * @route PUT /api/auth/change-password
 * @access Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password +passwordHistory');

    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    const isInHistory = await user.isPasswordInHistory(newPassword);
    if (isInHistory) {
      return res.status(400).json({
        success: false,
        message: 'Password cannot be the same as your last 3 passwords',
      });
    }

    user.password = newPassword;
    user.refreshTokens = []; // Logout all other devices
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please login again.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get current user info
 * @route GET /api/auth/me
 * @access Private
 */
const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: { user: req.user },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  googleLogin,
  facebookLogin,
  appleLogin,
  biometricLogin,
  verifyEmail,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout,
  logoutAll,
  changePassword,
  getMe,
};
