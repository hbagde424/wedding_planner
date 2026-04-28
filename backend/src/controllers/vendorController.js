const Vendor = require('../models/Vendor');
const User = require('../models/User');
const Review = require('../models/Review');
const { buildPaginationMeta } = require('../middleware/pagination');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryUpload');
const { generateSlug } = require('../utils/helpers');
const { VENDOR_CATEGORIES } = require('../constants/categories');

/**
 * @desc  Create vendor profile
 * @route POST /api/vendors
 * @access Private (Vendor)
 */
const createVendorProfile = async (req, res, next) => {
  try {
    // Check if vendor profile already exists
    const existing = await Vendor.findOne({ userId: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Vendor profile already exists' });
    }

    const { businessName, category, description, priceRange, location, contact, packages } = req.body;

    // Generate slug
    let slug = generateSlug(businessName);
    let counter = 1;
    while (await Vendor.findOne({ slug })) {
      slug = `${generateSlug(businessName)}-${counter++}`;
    }

    const vendor = await Vendor.create({
      userId: req.user._id,
      businessName,
      slug,
      category,
      description,
      priceRange,
      location,
      contact,
      packages: packages || [],
    });

    res.status(201).json({
      success: true,
      message: 'Vendor profile created. Pending admin approval.',
      data: { vendor },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get all vendors (public - with filters)
 * @route GET /api/vendors
 * @access Public
 */
const getAllVendors = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { category, city, minPrice, maxPrice, minRating, search, featured, lat, lng, radius } = req.query;

    const query = { isApproved: true, isDeleted: false };

    if (category) query.category = { $in: Array.isArray(category) ? category : [category] };
    if (city) query['location.city'] = { $regex: city, $options: 'i' };
    if (minPrice || maxPrice) {
      query['priceRange.min'] = {};
      if (minPrice) query['priceRange.min'].$gte = Number(minPrice);
      if (maxPrice) query['priceRange.max'] = { $lte: Number(maxPrice) };
    }
    if (minRating) query.rating = { $gte: Number(minRating) };
    if (featured === 'true') query.isFeatured = true;

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Geospatial query
    if (lat && lng) {
      const radiusKm = Number(radius) || 50;
      query['location.coordinates'] = {
        $near: {
          $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
          $maxDistance: radiusKm * 1000,
        },
      };
    }

    const [vendors, total] = await Promise.all([
      Vendor.find(query)
        .populate('userId', 'name email profileImage')
        .select('-availability -documents -payoutDetails')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Vendor.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        vendors,
        pagination: buildPaginationMeta(total, page, limit),
        categories: VENDOR_CATEGORIES,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get vendor by ID
 * @route GET /api/vendors/:id
 * @access Public
 */
const getVendorById = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({
      _id: req.params.id,
      isApproved: true,
      isDeleted: false,
    }).populate('userId', 'name email profileImage');

    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    // Get reviews
    const reviews = await Review.find({ vendorId: vendor._id, isVisible: true })
      .populate('clientId', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(10);

    // Calculate rating distribution
    const ratingDist = await Review.aggregate([
      { $match: { vendorId: vendor._id, isVisible: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: { vendor, reviews, ratingDistribution: ratingDist },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Update vendor profile
 * @route PUT /api/vendors/:id
 * @access Private (Vendor/Admin)
 */
const updateVendorProfile = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ _id: req.params.id, isDeleted: false });

    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });

    if (vendor.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const allowedFields = [
      'businessName', 'description', 'subCategories', 'location', 'contact',
      'priceRange', 'packages', 'customQuote', 'cancellationPolicy', 'travelPolicy',
      'paymentTerms', 'advancePercentage', 'bufferDays', 'maxBookingsPerDay',
      'teamSize', 'yearEstablished', 'languagesSpoken', 'payoutDetails', 'isOnVacation',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const updated = await Vendor.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Vendor profile updated',
      data: { vendor: updated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Upload portfolio items
 * @route POST /api/vendors/:id/portfolio
 * @access Private (Vendor)
 */
const uploadPortfolio = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const uploadPromises = req.files.map((file) =>
      uploadToCloudinary(file.buffer, { folder: `wedperfect/vendors/${vendor._id}/portfolio` })
    );

    const uploaded = await Promise.all(uploadPromises);

    const galleryItems = uploaded.map((u) => ({
      url: u.url,
      publicId: u.publicId,
      weddingType: req.body.weddingType || '',
      tags: req.body.tags ? req.body.tags.split(',') : [],
    }));

    await Vendor.updateOne(
      { _id: vendor._id },
      { $push: { gallery: { $each: galleryItems } } }
    );

    res.status(200).json({
      success: true,
      message: 'Portfolio uploaded successfully',
      data: { gallery: galleryItems },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Update vendor availability
 * @route PUT /api/vendors/availability
 * @access Private (Vendor)
 */
const updateAvailability = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });

    const { dates, isBlocked, reason } = req.body;

    if (!Array.isArray(dates)) {
      return res.status(400).json({ success: false, message: 'dates must be an array' });
    }

    const slots = dates.map((date) => ({ date: new Date(date), isBlocked, reason }));

    // Remove existing entries for these dates and add new ones
    const datesToRemove = dates.map((d) => new Date(d));
    await Vendor.updateOne(
      { _id: vendor._id },
      { $pull: { availability: { date: { $in: datesToRemove } } } }
    );

    await Vendor.updateOne(
      { _id: vendor._id },
      { $push: { availability: { $each: slots } } }
    );

    res.status(200).json({
      success: true,
      message: 'Availability updated',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get current vendor's own profile
 * @route GET /api/vendors/me
 * @access Private (Vendor)
 */
const getMyVendorProfile = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id, isDeleted: false });

    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor profile not found' });
    }

    res.status(200).json({
      success: true,
      data: { vendor },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createVendorProfile,
  getAllVendors,
  getVendorById,
  updateVendorProfile,
  uploadPortfolio,
  updateAvailability,
  getMyVendorProfile,
};
