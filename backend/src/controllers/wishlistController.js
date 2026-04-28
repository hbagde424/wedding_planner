const Wishlist = require('../models/Wishlist');
const Vendor = require('../models/Vendor');
const { buildPaginationMeta } = require('../middleware/pagination');

/**
 * @desc  Add vendor to wishlist / Update notes
 * @route POST /api/wishlist
 */
const addToWishlist = async (req, res, next) => {
  try {
    const { vendorId, weddingId, notes, category } = req.body;

    // Verify vendor exists
    const vendor = await Vendor.findOne({ _id: vendorId, isApproved: true, isDeleted: false });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });

    const item = await Wishlist.findOneAndUpdate(
      { clientId: req.user._id, vendorId },
      { clientId: req.user._id, vendorId, weddingId: weddingId || null, notes: notes || '', savedAt: new Date() },
      { upsert: true, new: true }
    ).populate('vendorId', 'businessName category coverPhoto rating priceRange location');

    res.status(201).json({
      success: true,
      message: 'Added to wishlist',
      data: { item },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Get all wishlist items for current user
 * @route GET /api/wishlist
 */
const getWishlist = async (req, res, next) => {
  try {
    const { page, limit, skip } = req.pagination;
    const { category, weddingId } = req.query;

    const query = { clientId: req.user._id };
    if (weddingId) query.weddingId = weddingId;

    const items = await Wishlist.find(query)
      .populate({
        path: 'vendorId',
        select: 'businessName category coverPhoto rating priceRange location contact isApproved',
      })
      .sort({ savedAt: -1 })
      .skip(skip)
      .limit(limit);

    // Filter by category on populated data
    const filtered = category
      ? items.filter((i) => i.vendorId?.category === category)
      : items;

    const total = await Wishlist.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        items: filtered,
        pagination: buildPaginationMeta(total, page, limit),
      },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Check if vendor is wishlisted
 * @route GET /api/wishlist/check/:vendorId
 */
const checkWishlist = async (req, res, next) => {
  try {
    const item = await Wishlist.findOne({
      clientId: req.user._id,
      vendorId: req.params.vendorId,
    });
    res.status(200).json({ success: true, data: { isWishlisted: !!item, item } });
  } catch (error) { next(error); }
};

/**
 * @desc  Update wishlist notes
 * @route PUT /api/wishlist/:id
 */
const updateWishlistItem = async (req, res, next) => {
  try {
    const { notes, weddingId } = req.body;
    const item = await Wishlist.findOneAndUpdate(
      { _id: req.params.id, clientId: req.user._id },
      { $set: { notes, weddingId } },
      { new: true }
    ).populate('vendorId', 'businessName category coverPhoto rating');

    if (!item) return res.status(404).json({ success: false, message: 'Wishlist item not found' });
    res.status(200).json({ success: true, data: { item } });
  } catch (error) { next(error); }
};

/**
 * @desc  Remove from wishlist
 * @route DELETE /api/wishlist/:id
 */
const removeFromWishlist = async (req, res, next) => {
  try {
    const result = await Wishlist.findOneAndDelete({ _id: req.params.id, clientId: req.user._id });
    if (!result) {
      // Try by vendorId
      await Wishlist.findOneAndDelete({ vendorId: req.params.id, clientId: req.user._id });
    }
    res.status(200).json({ success: true, message: 'Removed from wishlist' });
  } catch (error) { next(error); }
};

/**
 * @desc  Clear entire wishlist (optionally per wedding)
 * @route DELETE /api/wishlist/clear
 */
const clearWishlist = async (req, res, next) => {
  try {
    const query = { clientId: req.user._id };
    if (req.query.weddingId) query.weddingId = req.query.weddingId;
    await Wishlist.deleteMany(query);
    res.status(200).json({ success: true, message: 'Wishlist cleared' });
  } catch (error) { next(error); }
};

module.exports = {
  addToWishlist,
  getWishlist,
  checkWishlist,
  updateWishlistItem,
  removeFromWishlist,
  clearWishlist,
};
