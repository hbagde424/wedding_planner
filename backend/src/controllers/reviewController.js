const Review = require('../models/Review');
const Vendor = require('../models/Vendor');
const Booking = require('../models/Booking');
const { buildPaginationMeta } = require('../middleware/pagination');

const createReview = async (req, res, next) => {
  try {
    const { vendorId, weddingId, bookingId, rating, qualityRating, punctualityRating, valueRating, communicationRating, comment } = req.body;

    // Check booking completed
    const booking = await Booking.findOne({ _id: bookingId, clientId: req.user._id, status: 'completed' });
    if (!booking) return res.status(400).json({ success: false, message: 'You can only review after service completion' });

    const review = await Review.create({
      vendorId, weddingId, clientId: req.user._id, bookingId,
      rating, qualityRating, punctualityRating, valueRating, communicationRating, comment,
    });

    // Recalculate vendor rating
    const stats = await Review.aggregate([
      { $match: { vendorId: review.vendorId, isVisible: true } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats.length > 0) {
      await Vendor.findByIdAndUpdate(vendorId, {
        rating: Math.round(stats[0].avg * 10) / 10,
        ratingCount: stats[0].count,
        totalReviews: stats[0].count,
      });
    }

    res.status(201).json({ success: true, data: { review } });
  } catch (error) { next(error); }
};

const getReviewsByVendor = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { minRating, maxRating } = req.query;
    const query = { vendorId: req.params.vendorId, isVisible: true };
    if (minRating || maxRating) {
      query.rating = {};
      if (minRating) query.rating.$gte = Number(minRating);
      if (maxRating) query.rating.$lte = Number(maxRating);
    }
    const [reviews, total] = await Promise.all([
      Review.find(query).populate('clientId', 'name profileImage').sort(sort).skip(skip).limit(limit),
      Review.countDocuments(query),
    ]);
    res.status(200).json({ success: true, data: { reviews, pagination: buildPaginationMeta(total, page, limit) } });
  } catch (error) { next(error); }
};

const replyToReview = async (req, res, next) => {
  try {
    const { content } = req.body;
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(403).json({ success: false, message: 'Only vendors can reply to reviews' });

    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, vendorId: vendor._id },
      { $set: { reply: { content, repliedAt: new Date() } } },
      { new: true }
    );

    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.status(200).json({ success: true, data: { review } });
  } catch (error) { next(error); }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (review.clientId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    await review.deleteOne();
    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error) { next(error); }
};

module.exports = { createReview, getReviewsByVendor, replyToReview, deleteReview };
