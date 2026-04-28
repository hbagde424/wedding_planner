const express = require('express');
const router = express.Router();
const { getChatRooms, getMessages, sendMessage, markMessagesAsRead, deleteMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../config/multer');

router.use(protect);
router.get('/rooms', getChatRooms);
router.get('/messages/:roomId', getMessages);
router.post('/message', uploadSingle.single('file'), sendMessage);
router.put('/messages/:roomId/read', markMessagesAsRead);
router.delete('/messages/:id', deleteMessage);

module.exports = router;
