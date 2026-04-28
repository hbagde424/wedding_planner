const express = require('express');
const router = express.Router();
const { createBlog, getAllBlogs, getBlogBySlug, updateBlog, deleteBlog, likeBlog, addComment } = require('../controllers/blogController');
const { protect, optionalAuth } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');
const { cachePublic } = require('../middleware/cache');
const { uploadSingle } = require('../config/multer');

router.get('/', cachePublic, paginate, getAllBlogs);
router.get('/:slug', cachePublic, getBlogBySlug);
router.post('/:id/like', protect, likeBlog);
router.post('/:id/comment', protect, addComment);
router.post('/', protect, adminOnly, uploadSingle.single('featuredImage'), createBlog);
router.put('/:id', protect, adminOnly, updateBlog);
router.delete('/:id', protect, adminOnly, deleteBlog);

module.exports = router;
