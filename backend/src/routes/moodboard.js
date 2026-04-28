const express = require('express');
const router = express.Router();
const {
  getMoodboard, addItem, updateMoodboard,
  removeItem, shareMoodboard, getPublicMoodboard,
} = require('../controllers/moodboardController');
const { protect } = require('../middleware/auth');
const { clientOrAdmin } = require('../middleware/roleCheck');
const { uploadSingle } = require('../config/multer');

// Public route
router.get('/shared/:token', getPublicMoodboard);

// Protected routes
router.use(protect);

router.get('/:weddingId', getMoodboard);
router.put('/:weddingId', clientOrAdmin, updateMoodboard);
router.post('/:weddingId/items', clientOrAdmin, uploadSingle.single('image'), addItem);
router.delete('/:weddingId/items/:itemId', clientOrAdmin, removeItem);
router.post('/:weddingId/share', clientOrAdmin, shareMoodboard);

module.exports = router;
