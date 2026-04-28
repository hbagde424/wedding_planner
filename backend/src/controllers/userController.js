const User = require('../models/User');
const Vendor = require('../models/Vendor');
const { buildPaginationMeta } = require('../middleware/pagination');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

/**
 * @desc  Get current user profile
 * @route GET /api/users/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, data: { user } });
  } catch (error) { next(error); }
};

/**
 * @desc  Update profile details
 * @route PUT /api/users/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'address', 'dateOfBirth', 'preferences', 'bio'];
    const updates = {};
    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, message: 'Profile updated', data: { user } });
  } catch (error) { next(error); }
};

/**
 * @desc  Upload profile avatar
 * @route POST /api/users/avatar
 */
const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image provided' });

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'wedperfect/avatars',
      transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: result.url },
      { new: true }
    );

    res.status(200).json({ success: true, message: 'Avatar updated', data: { profileImage: result.url, user } });
  } catch (error) { next(error); }
};

/**
 * @desc  Delete own account (soft delete)
 * @route DELETE /api/users/account
 */
const deleteAccount = async (req, res, next) => {
  try {
    const { reason } = req.body;
    await User.findByIdAndUpdate(req.user._id, {
      $set: { isActive: false, deletedAt: new Date(), deletionReason: reason },
      $unset: { refreshTokens: 1 },
    });
    res.status(200).json({ success: true, message: 'Account deleted successfully.' });
  } catch (error) { next(error); }
};

/**
 * @desc  Get user notifications
 * @route GET /api/users/notifications
 */
const getNotifications = async (req, res, next) => {
  try {
    const Notification = require('../models/Notification');
    const { page, limit, skip } = req.pagination;
    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments({ userId: req.user._id }),
      Notification.countDocuments({ userId: req.user._id, isRead: false }),
    ]);
    res.status(200).json({ success: true, data: { notifications, unreadCount, pagination: buildPaginationMeta(total, page, limit) } });
  } catch (error) { next(error); }
};

/**
 * @desc  Mark notifications as read
 * @route PUT /api/users/notifications/read
 */
const markNotificationsRead = async (req, res, next) => {
  try {
    const Notification = require('../models/Notification');
    const { ids } = req.body; // optional array of ids; if empty, mark all
    const query = { userId: req.user._id };
    if (ids && ids.length > 0) query._id = { $in: ids };
    await Notification.updateMany(query, { $set: { isRead: true, readAt: new Date() } });
    res.status(200).json({ success: true, message: 'Notifications marked as read' });
  } catch (error) { next(error); }
};

/**
 * @desc  Update user preferences
 * @route PUT /api/users/preferences
 */
const updatePreferences = async (req, res, next) => {
  try {
    const { theme, language, emailNotifications, smsNotifications, pushNotifications } = req.body;
    const updates = {};
    if (theme !== undefined) updates['preferences.theme'] = theme;
    if (language !== undefined) updates['preferences.language'] = language;
    if (emailNotifications !== undefined) updates['preferences.emailNotifications'] = emailNotifications;
    if (smsNotifications !== undefined) updates['preferences.smsNotifications'] = smsNotifications;
    if (pushNotifications !== undefined) updates['preferences.pushNotifications'] = pushNotifications;

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });
    res.status(200).json({ success: true, message: 'Preferences updated', data: { user } });
  } catch (error) { next(error); }
};

/**
 * @desc  Get public vendor profile by userId
 * @route GET /api/users/:id/vendor-profile
 */
const getVendorByUserId = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.params.id, isApproved: true })
      .populate('userId', 'name email profileImage');
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    res.status(200).json({ success: true, data: { vendor } });
  } catch (error) { next(error); }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  deleteAccount,
  getNotifications,
  markNotificationsRead,
  updatePreferences,
  getVendorByUserId,
};
