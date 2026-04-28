const express = require('express');
const router = express.Router();
const {
  getWebsite, updateWebsite, uploadCoverPhoto, uploadGallery, togglePublish, getPublicWebsite,
} = require('../controllers/websiteController');
const { protect } = require('../middleware/auth');
const { clientOrAdmin } = require('../middleware/roleCheck');
const { uploadMultiple, uploadSingle } = require('../config/multer');

// Public route - no auth
router.get('/public/:slug', getPublicWebsite);

// Protected routes
router.use(protect, clientOrAdmin);
router.get('/:weddingId', getWebsite);
router.put('/:weddingId', updateWebsite);
router.post('/:weddingId/cover', uploadSingle.single('image'), uploadCoverPhoto);
router.post('/:weddingId/gallery', uploadMultiple.array('photos', 30), uploadGallery);
router.put('/:weddingId/publish', togglePublish);

module.exports = router;
