const express = require('express');
const router = express.Router();
const {
  register, login, googleLogin, facebookLogin, appleLogin, biometricLogin, verifyEmail,
  forgotPassword, resetPassword, refreshToken,
  logout, logoutAll, changePassword, getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { loginLimiter, authLimiter } = require('../middleware/rateLimiter');

// Public routes
router.post('/register', authLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/google', authLimiter, googleLogin);
router.post('/facebook', authLimiter, facebookLogin);
router.post('/apple', authLimiter, appleLogin);
router.post('/biometric', authLimiter, biometricLogin);
router.post('/verify-email', verifyEmail);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/refresh-token', refreshToken);

// Protected routes
router.use(protect);
router.get('/me', getMe);
router.post('/logout', logout);
router.post('/logout-all', logoutAll);
router.put('/change-password', changePassword);

module.exports = router;
