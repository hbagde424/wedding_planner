const express = require('express');
const router = express.Router();
const {
  addToWishlist, getWishlist, checkWishlist, updateWishlistItem, removeFromWishlist, clearWishlist,
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');
const { clientOrAdmin } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');

router.use(protect, clientOrAdmin);

router.post('/', addToWishlist);
router.get('/', paginate, getWishlist);
router.delete('/clear', clearWishlist);
router.get('/check/:vendorId', checkWishlist);
router.put('/:id', updateWishlistItem);
router.delete('/:id', removeFromWishlist);

module.exports = router;
