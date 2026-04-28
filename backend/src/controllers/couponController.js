const Coupon = require('../models/Coupon');
const { buildPaginationMeta } = require('../middleware/pagination');

/**
 * @desc  Validate and apply coupon
 * @route POST /api/coupons/validate
 */
const validateCoupon = async (req, res, next) => {
  try {
    const { code, orderAmount, vendorId, vendorCategory } = req.body;

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid coupon code' });
    }

    if (!coupon.isActive) {
      return res.status(400).json({ success: false, message: 'This coupon is no longer active' });
    }

    if (new Date() > coupon.validUntil) {
      return res.status(400).json({ success: false, message: 'This coupon has expired' });
    }

    if (new Date() < coupon.validFrom) {
      return res.status(400).json({ success: false, message: 'This coupon is not active yet' });
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'This coupon has reached its usage limit' });
    }

    // Per-user check
    const userUsageCount = coupon.usedBy.filter(
      (uid) => uid.toString() === req.user._id.toString()
    ).length;

    if (userUsageCount >= coupon.perUserLimit) {
      return res.status(400).json({ success: false, message: 'You have already used this coupon' });
    }

    // Minimum order check
    if (orderAmount && orderAmount < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${coupon.minOrderAmount.toLocaleString()} required`,
      });
    }

    // Category targeting check
    if (coupon.applicableCategories?.length > 0 && vendorCategory) {
      if (!coupon.applicableCategories.includes(vendorCategory)) {
        return res.status(400).json({ success: false, message: 'Coupon not applicable for this vendor category' });
      }
    }

    // New users only
    if (coupon.applicableFor === 'new_users') {
      const Booking = require('../models/Booking');
      const existingBookings = await Booking.countDocuments({ clientId: req.user._id });
      if (existingBookings > 0) {
        return res.status(400).json({ success: false, message: 'This coupon is only for new users' });
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((orderAmount * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
      }
    } else {
      discountAmount = Math.min(coupon.discountValue, orderAmount);
    }

    const finalAmount = Math.max(0, orderAmount - discountAmount);

    res.status(200).json({
      success: true,
      message: '🎉 Coupon applied successfully!',
      data: {
        coupon: {
          _id: coupon._id,
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
        },
        discountAmount,
        finalAmount,
        savings: discountAmount,
      },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Apply coupon (mark as used after payment)
 * @route POST /api/coupons/apply
 */
const applyCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;

    const coupon = await Coupon.findOneAndUpdate(
      { code: code.toUpperCase(), isActive: true },
      {
        $inc: { usedCount: 1 },
        $push: { usedBy: req.user._id },
      },
      { new: true }
    );

    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });

    res.status(200).json({ success: true, message: 'Coupon applied', data: { coupon } });
  } catch (error) { next(error); }
};

/**
 * @desc  Get all coupons (admin)
 * @route GET /api/coupons
 */
const getAllCoupons = async (req, res, next) => {
  try {
    const { page, limit, skip } = req.pagination;
    const { isActive, search } = req.query;

    const query = {};
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) query.code = { $regex: search, $options: 'i' };

    const [coupons, total] = await Promise.all([
      Coupon.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('createdBy', 'name'),
      Coupon.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: { coupons, pagination: buildPaginationMeta(total, page, limit) },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Create coupon (admin)
 * @route POST /api/coupons
 */
const createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create({ ...req.body, createdBy: req.user._id, code: req.body.code.toUpperCase() });
    res.status(201).json({ success: true, data: { coupon } });
  } catch (error) { next(error); }
};

/**
 * @desc  Update coupon (admin)
 * @route PUT /api/coupons/:id
 */
const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.status(200).json({ success: true, data: { coupon } });
  } catch (error) { next(error); }
};

/**
 * @desc  Delete coupon (admin)
 * @route DELETE /api/coupons/:id
 */
const deleteCoupon = async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Coupon deleted' });
  } catch (error) { next(error); }
};

module.exports = {
  validateCoupon, applyCoupon, getAllCoupons, createCoupon, updateCoupon, deleteCoupon,
};
