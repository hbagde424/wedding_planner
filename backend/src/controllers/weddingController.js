const Wedding = require('../models/Wedding');
const Task = require('../models/Task');
const Guest = require('../models/Guest');
const Expense = require('../models/Expense');
const Booking = require('../models/Booking');
const { WEDDING_STATUS } = require('../constants/weddingStatus');
const { generateSlug } = require('../utils/helpers');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryUpload');
const { buildPaginationMeta } = require('../middleware/pagination');

/**
 * @desc  Create new wedding
 * @route POST /api/weddings
 * @access Private (Client)
 */
const createWedding = async (req, res, next) => {
  try {
    const {
      title, groomName, brideName, partner1Name, partner2Name,
      weddingDate, expectedGuestCount, budget, currency, weddingType,
      weddingStyle, location, notes,
    } = req.body;

    // Generate unique website slug
    const baseSlug = generateSlug(`${groomName || partner1Name}-${brideName || partner2Name}`);
    let websiteSlug = baseSlug;
    let counter = 1;
    while (await Wedding.findOne({ websiteSlug })) {
      websiteSlug = `${baseSlug}-${counter++}`;
    }

    const wedding = await Wedding.create({
      title,
      userId: req.user._id,
      groomName,
      brideName,
      partner1Name,
      partner2Name,
      weddingDate,
      expectedGuestCount,
      budget,
      currency: currency || 'INR',
      weddingType,
      weddingStyle,
      location,
      notes,
      websiteSlug,
    });

    res.status(201).json({
      success: true,
      message: 'Wedding created successfully',
      data: { wedding },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get all weddings for current user
 * @route GET /api/weddings
 * @access Private
 */
const getMyWeddings = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { status } = req.query;

    const query = {
      userId: req.user._id,
      isDeleted: false,
    };

    if (status) query.status = status;

    const [weddings, total] = await Promise.all([
      Wedding.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select('-timeline -photos -websiteData'),
      Wedding.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        weddings,
        pagination: buildPaginationMeta(total, page, limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get single wedding by ID
 * @route GET /api/weddings/:id
 * @access Private
 */
const getWeddingById = async (req, res, next) => {
  try {
    const wedding = await Wedding.findOne({
      _id: req.params.id,
      isDeleted: false,
    }).populate('coPlanner', 'name email profileImage');

    if (!wedding) {
      return res.status(404).json({ success: false, message: 'Wedding not found' });
    }

    // Check ownership or admin
    if (
      wedding.userId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' &&
      wedding.coPlanner?._id?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Get stats
    const [taskCount, guestCount, expenseTotal, bookingCount] = await Promise.all([
      Task.countDocuments({ weddingId: wedding._id }),
      Guest.countDocuments({ weddingId: wedding._id }),
      Expense.aggregate([
        { $match: { weddingId: wedding._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Booking.countDocuments({ weddingId: wedding._id }),
    ]);

    const stats = {
      totalTasks: taskCount,
      totalGuests: guestCount,
      totalExpenses: expenseTotal[0]?.total || 0,
      totalBookings: bookingCount,
    };

    // Update actual budget
    if (stats.totalExpenses !== wedding.actualBudget) {
      await Wedding.updateOne({ _id: wedding._id }, { actualBudget: stats.totalExpenses });
      wedding.actualBudget = stats.totalExpenses;
    }

    res.status(200).json({
      success: true,
      data: { wedding, stats },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Update wedding
 * @route PUT /api/weddings/:id
 * @access Private
 */
const updateWedding = async (req, res, next) => {
  try {
    const wedding = await Wedding.findOne({ _id: req.params.id, isDeleted: false });

    if (!wedding) {
      return res.status(404).json({ success: false, message: 'Wedding not found' });
    }

    if (wedding.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const allowedFields = [
      'title', 'groomName', 'brideName', 'partner1Name', 'partner2Name',
      'weddingDate', 'expectedGuestCount', 'budget', 'currency', 'weddingType',
      'weddingStyle', 'location', 'notes', 'status', 'giftRegistry',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const updatedWedding = await Wedding.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Wedding updated successfully',
      data: { wedding: updatedWedding },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Delete wedding (soft delete)
 * @route DELETE /api/weddings/:id
 * @access Private
 */
const deleteWedding = async (req, res, next) => {
  try {
    const wedding = await Wedding.findOne({ _id: req.params.id, isDeleted: false });

    if (!wedding) {
      return res.status(404).json({ success: false, message: 'Wedding not found' });
    }

    if (wedding.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    await Wedding.updateOne(
      { _id: req.params.id },
      { isDeleted: true, deletedAt: new Date() }
    );

    res.status(200).json({
      success: true,
      message: 'Wedding deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Add timeline event
 * @route POST /api/weddings/:id/timeline
 * @access Private
 */
const addTimelineEvent = async (req, res, next) => {
  try {
    const wedding = await Wedding.findOne({ _id: req.params.id, isDeleted: false });

    if (!wedding) return res.status(404).json({ success: false, message: 'Wedding not found' });

    if (wedding.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    wedding.timeline.push({
      ...req.body,
      order: wedding.timeline.length,
    });

    await wedding.save();

    res.status(201).json({
      success: true,
      message: 'Timeline event added',
      data: { timeline: wedding.timeline },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Upload wedding photos
 * @route POST /api/weddings/:id/photos
 * @access Private
 */
const uploadWeddingPhotos = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const wedding = await Wedding.findOne({ _id: req.params.id, isDeleted: false });
    if (!wedding) return res.status(404).json({ success: false, message: 'Wedding not found' });

    if (wedding.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const uploadPromises = req.files.map((file) =>
      uploadToCloudinary(file.buffer, { folder: `wedperfect/weddings/${req.params.id}` })
    );

    const uploaded = await Promise.all(uploadPromises);

    const photos = uploaded.map((u, idx) => ({
      url: u.url,
      publicId: u.publicId,
      caption: req.body.captions ? req.body.captions[idx] : '',
    }));

    await Wedding.updateOne({ _id: req.params.id }, { $push: { photos: { $each: photos } } });

    res.status(200).json({
      success: true,
      message: `${photos.length} photo(s) uploaded successfully`,
      data: { photos },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Add co-planner
 * @route POST /api/weddings/:id/co-planner
 * @access Private
 */
const addCoPlanner = async (req, res, next) => {
  try {
    const { userId } = req.body;

    const wedding = await Wedding.findOne({ _id: req.params.id, isDeleted: false });
    if (!wedding) return res.status(404).json({ success: false, message: 'Wedding not found' });

    if (wedding.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the owner can add co-planners' });
    }

    wedding.coPlanner = userId;
    await wedding.save();

    res.status(200).json({
      success: true,
      message: 'Co-planner added successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createWedding,
  getMyWeddings,
  getWeddingById,
  updateWedding,
  deleteWedding,
  addTimelineEvent,
  uploadWeddingPhotos,
  addCoPlanner,
};
