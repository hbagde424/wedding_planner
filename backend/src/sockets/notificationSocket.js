const logger = require('../config/logger');

const notificationSocket = (io) => {
  // Notification events are handled through user-specific rooms
  // This module extends the socket for notification-specific logic

  io.on('connection', (socket) => {
    if (!socket.user) return;

    // Send unread count on connection
    const sendUnreadCount = async () => {
      try {
        const Notification = require('../models/Notification');
        const count = await Notification.countDocuments({
          userId: socket.user._id,
          isRead: false,
        });
        socket.emit('unread_count', { count });
      } catch (e) {
        logger.error(`Unread count error: ${e.message}`);
      }
    };

    sendUnreadCount();

    // Listen for notification read event
    socket.on('notification_read', async ({ notificationId }) => {
      try {
        const Notification = require('../models/Notification');
        await Notification.findByIdAndUpdate(notificationId, {
          $set: { isRead: true, readAt: new Date() },
        });
        sendUnreadCount();
      } catch (e) {}
    });

    socket.on('notifications_read_all', async () => {
      try {
        const Notification = require('../models/Notification');
        await Notification.updateMany(
          { userId: socket.user._id, isRead: false },
          { $set: { isRead: true, readAt: new Date() } }
        );
        socket.emit('unread_count', { count: 0 });
      } catch (e) {}
    });
  });
};

module.exports = notificationSocket;
