const Message = require('../models/Message');
const { generateChatRoomId } = require('../utils/helpers');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');
const { getIO } = require('../config/socket');

const getChatRooms = async (req, res, next) => {
  try {
    const userId = req.user._id.toString();
    const rooms = await Message.aggregate([
      {
        $match: {
          $or: [
            { senderId: req.user._id },
            { receiverId: req.user._id },
          ],
          deletedForEveryone: false,
          deletedFor: { $ne: req.user._id },
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$chatRoomId',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [{ $and: [{ $eq: ['$receiverId', req.user._id] }, { $eq: ['$isRead', false] }] }, 1, 0],
            },
          },
        },
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
      { $limit: 50 },
    ]);

    res.status(200).json({ success: true, data: { rooms } });
  } catch (error) { next(error); }
};

const getMessages = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const messages = await Message.find({
      chatRoomId: roomId,
      deletedForEveryone: false,
      deletedFor: { $ne: req.user._id },
    })
      .populate('senderId', 'name profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Mark as read
    await Message.updateMany(
      { chatRoomId: roomId, receiverId: req.user._id, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );

    res.status(200).json({ success: true, data: { messages: messages.reverse() } });
  } catch (error) { next(error); }
};

const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content, contentType = 'text', replyTo } = req.body;
    const chatRoomId = generateChatRoomId(req.user._id, receiverId);

    let fileData = {};
    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.buffer, { folder: 'wedperfect/chat' });
      fileData = {
        fileUrl: uploaded.url,
        filePublicId: uploaded.publicId,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        fileMimeType: req.file.mimetype,
      };
    }

    const message = await Message.create({
      chatRoomId,
      senderId: req.user._id,
      receiverId,
      content,
      contentType: req.file ? (req.file.mimetype.startsWith('image/') ? 'image' : 'file') : contentType,
      replyTo,
      ...fileData,
    });

    await message.populate('senderId', 'name profileImage');

    // Emit to receiver
    try {
      const io = getIO();
      io.to(`user_${receiverId}`).emit('new_message', message);
    } catch (e) {}

    res.status(201).json({ success: true, data: { message } });
  } catch (error) { next(error); }
};

const markMessagesAsRead = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    await Message.updateMany(
      { chatRoomId: roomId, receiverId: req.user._id, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );
    res.status(200).json({ success: true, message: 'Messages marked as read' });
  } catch (error) { next(error); }
};

const deleteMessage = async (req, res, next) => {
  try {
    const { forEveryone } = req.body;
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ success: false, message: 'Message not found' });

    if (forEveryone) {
      // Can only delete own messages within 5 minutes
      const fiveMin = 5 * 60 * 1000;
      if (message.senderId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'You can only delete your own messages' });
      }
      if (Date.now() - message.createdAt > fiveMin) {
        return res.status(400).json({ success: false, message: 'Cannot delete message after 5 minutes' });
      }
      await message.updateOne({ deletedForEveryone: true, deletedForEveryoneAt: new Date() });
    } else {
      await message.updateOne({ $push: { deletedFor: req.user._id } });
    }

    res.status(200).json({ success: true, message: 'Message deleted' });
  } catch (error) { next(error); }
};

module.exports = { getChatRooms, getMessages, sendMessage, markMessagesAsRead, deleteMessage };
