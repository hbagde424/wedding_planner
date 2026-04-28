const express = require('express');
const router = express.Router();
const {
  getProfile, updateProfile, uploadAvatar, deleteAccount,
  getNotifications, markNotificationsRead, updatePreferences, getVendorByUserId,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { paginate } = require('../middleware/pagination');
const { uploadSingle } = require('../config/multer');

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/avatar', uploadSingle.single('image'), uploadAvatar);
router.put('/preferences', updatePreferences);
router.delete('/account', deleteAccount);

// Notifications
router.get('/notifications', paginate, getNotifications);
router.put('/notifications/read', markNotificationsRead);

// Public vendor lookup by userId
router.get('/:id/vendor-profile', getVendorByUserId);

module.exports = router;
