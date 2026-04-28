const Moodboard = require('../models/Moodboard');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');
const { generateRandomToken } = require('../utils/generateToken');

/**
 * @desc  Get moodboard for wedding
 * @route GET /api/moodboard/:weddingId
 */
const getMoodboard = async (req, res, next) => {
  try {
    let moodboard = await Moodboard.findOne({ weddingId: req.params.weddingId });

    if (!moodboard) {
      moodboard = await Moodboard.create({
        weddingId: req.params.weddingId,
        clientId: req.user._id,
      });
    }

    res.status(200).json({ success: true, data: { moodboard } });
  } catch (error) { next(error); }
};

/**
 * @desc  Add item (image) to moodboard
 * @route POST /api/moodboard/:weddingId/items
 */
const addItem = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image uploaded' });

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: `wedperfect/moodboards/${req.params.weddingId}`,
    });

    const { note, tags, sourceUrl } = req.body;
    const item = {
      url: result.url,
      publicId: result.publicId,
      note,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      sourceUrl,
    };

    const moodboard = await Moodboard.findOneAndUpdate(
      { weddingId: req.params.weddingId },
      { $push: { items: item } },
      { new: true }
    );

    res.status(201).json({ success: true, data: { moodboard, item } });
  } catch (error) { next(error); }
};

/**
 * @desc  Update moodboard (colors, fonts, title)
 * @route PUT /api/moodboard/:weddingId
 */
const updateMoodboard = async (req, res, next) => {
  try {
    const { title, description, colors, fonts } = req.body;
    
    const moodboard = await Moodboard.findOneAndUpdate(
      { weddingId: req.params.weddingId, clientId: req.user._id },
      { $set: { title, description, colors, fonts } },
      { new: true }
    );

    res.status(200).json({ success: true, data: { moodboard } });
  } catch (error) { next(error); }
};

/**
 * @desc  Remove item from moodboard
 * @route DELETE /api/moodboard/:weddingId/items/:itemId
 */
const removeItem = async (req, res, next) => {
  try {
    const moodboard = await Moodboard.findOneAndUpdate(
      { weddingId: req.params.weddingId },
      { $pull: { items: { _id: req.params.itemId } } },
      { new: true }
    );
    res.status(200).json({ success: true, data: { moodboard } });
  } catch (error) { next(error); }
};

/**
 * @desc  Generate share link for moodboard
 * @route POST /api/moodboard/:weddingId/share
 */
const shareMoodboard = async (req, res, next) => {
  try {
    const shareToken = generateRandomToken(16);
    const moodboard = await Moodboard.findOneAndUpdate(
      { weddingId: req.params.weddingId },
      { $set: { isShared: true, shareToken } },
      { new: true }
    );
    const shareUrl = `${process.env.FRONTEND_URL}/moodboard/shared/${shareToken}`;
    res.status(200).json({ success: true, data: { shareUrl, shareToken } });
  } catch (error) { next(error); }
};

/**
 * @desc  Public view of moodboard
 * @route GET /api/moodboard/shared/:token
 */
const getPublicMoodboard = async (req, res, next) => {
  try {
    const moodboard = await Moodboard.findOne({ shareToken: req.params.token, isShared: true })
      .populate('weddingId', 'title groomName brideName weddingDate');
    
    if (!moodboard) return res.status(404).json({ success: false, message: 'Moodboard not found' });
    
    res.status(200).json({ success: true, data: { moodboard } });
  } catch (error) { next(error); }
};

module.exports = {
  getMoodboard,
  addItem,
  updateMoodboard,
  removeItem,
  shareMoodboard,
  getPublicMoodboard,
};
