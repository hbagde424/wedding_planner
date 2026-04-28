const Notification = require('../models/Notification');
const { buildPaginationMeta } = require('../middleware/pagination');

const getNotifications = async (req, res, next) => {
  try {
    const { page, limit, skip } = req.pagination;
    const query = { userId: req.user._id };
    const [notifications, total, unread] = await Promise.all([
      Notification.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(query),
      Notification.countDocuments({ userId: req.user._id, isRead: false }),
    ]);
    res.status(200).json({ success: true, data: { notifications, unreadCount: unread, pagination: buildPaginationMeta(total, page, limit) } });
  } catch (error) { next(error); }
};

const markAsRead = async (req, res, next) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { $set: { isRead: true, readAt: new Date() } });
    res.status(200).json({ success: true, message: 'Notification marked as read' });
  } catch (error) { next(error); }
};

const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { $set: { isRead: true, readAt: new Date() } });
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) { next(error); }
};

const deleteNotification = async (req, res, next) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Notification deleted' });
  } catch (error) { next(error); }
};

module.exports = { getNotifications, markAsRead, markAllRead, deleteNotification };
