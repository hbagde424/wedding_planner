const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const { generateChatRoomId } = require('../utils/helpers');
const logger = require('../config/logger');

const chatSocket = (io) => {
  // Authenticate socket connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name profileImage role');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.user.name} (${socket.id})`);

    // Join user's personal room for notifications
    socket.join(`user_${socket.user._id}`);

    // Join a chat room
    socket.on('join_room', ({ receiverId }) => {
      const roomId = generateChatRoomId(socket.user._id, receiverId);
      socket.join(roomId);
      socket.emit('room_joined', { roomId });
    });

    // Leave a room
    socket.on('leave_room', ({ receiverId }) => {
      const roomId = generateChatRoomId(socket.user._id, receiverId);
      socket.leave(roomId);
    });

    // Typing indicator
    socket.on('typing', ({ receiverId }) => {
      const roomId = generateChatRoomId(socket.user._id, receiverId);
      socket.to(roomId).emit('user_typing', {
        userId: socket.user._id,
        name: socket.user.name,
      });
    });

    // Stop typing
    socket.on('stop_typing', ({ receiverId }) => {
      const roomId = generateChatRoomId(socket.user._id, receiverId);
      socket.to(roomId).emit('user_stop_typing', { userId: socket.user._id });
    });

    // Send message via socket (alternative to REST API)
    socket.on('send_message', async (data) => {
      try {
        const { receiverId, content, contentType = 'text' } = data;
        const chatRoomId = generateChatRoomId(socket.user._id, receiverId);

        const message = await Message.create({
          chatRoomId,
          senderId: socket.user._id,
          receiverId,
          content,
          contentType,
        });

        await message.populate('senderId', 'name profileImage');

        // Send to receiver
        io.to(`user_${receiverId}`).emit('new_message', message);
        // Confirm to sender
        socket.emit('message_sent', message);
      } catch (error) {
        socket.emit('message_error', { error: error.message });
      }
    });

    // Mark messages as read
    socket.on('mark_read', async ({ roomId }) => {
      try {
        await Message.updateMany(
          { chatRoomId: roomId, receiverId: socket.user._id, isRead: false },
          { $set: { isRead: true, readAt: new Date() } }
        );

        // Notify the sender that messages were read
        socket.to(roomId).emit('messages_read', {
          roomId,
          readBy: socket.user._id,
        });
      } catch (error) {
        logger.error(`Mark read error: ${error.message}`);
      }
    });

    // Online/offline status
    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.user.name}`);
      io.emit('user_offline', { userId: socket.user._id });
    });

    // Broadcast online status to friends
    io.emit('user_online', { userId: socket.user._id });
  });
};

module.exports = chatSocket;
