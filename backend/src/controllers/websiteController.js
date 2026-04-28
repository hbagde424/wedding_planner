const mongoose = require('mongoose');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

const WeddingWebsite = require('../models/WeddingWebsite');

// Helper to generate unique slug
const generateWebsiteSlug = async (groomName, brideName) => {
  const base = `${groomName}-and-${brideName}`.toLowerCase()
    .replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').slice(0, 50);
  let slug = base;
  let counter = 1;
  while (await WeddingWebsite.findOne({ slug })) {
    slug = `${base}-${counter++}`;
  }
  return slug;
};

/**
 * @desc  Get or create wedding website
 * @route GET /api/website/:weddingId
 */
const getWebsite = async (req, res, next) => {
  try {
    let site = await WeddingWebsite.findOne({ weddingId: req.params.weddingId })
      .populate('weddingId', 'title groomName brideName weddingDate venue');

    if (!site) {
      const Wedding = require('../models/Wedding');
      const wedding = await Wedding.findById(req.params.weddingId);
      if (!wedding) return res.status(404).json({ success: false, message: 'Wedding not found' });

      const slug = await generateWebsiteSlug(wedding.groomName || 'groom', wedding.brideName || 'bride');

      site = await WeddingWebsite.create({
        weddingId: req.params.weddingId,
        clientId: req.user._id,
        slug,
        heroText: `Join us as ${wedding.groomName} & ${wedding.brideName} say "I Do"`,
        events: [{
          name: 'Wedding Ceremony',
          date: wedding.weddingDate,
          venue: wedding.venue,
          isMainEvent: true,
        }],
      });
    }

    res.status(200).json({ success: true, data: { site } });
  } catch (error) { next(error); }
};

/**
 * @desc  Update website content
 * @route PUT /api/website/:weddingId
 */
const updateWebsite = async (req, res, next) => {
  try {
    const allowedFields = [
      'template', 'primaryColor', 'fontFamily', 'heroText', 'story',
      'events', 'hotels', 'travelInfo', 'rsvpEnabled', 'rsvpDeadline',
      'rsvpMessage', 'registry', 'password',
    ];

    const updates = {};
    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const site = await WeddingWebsite.findOneAndUpdate(
      { weddingId: req.params.weddingId, clientId: req.user._id },
      { $set: updates },
      { new: true, upsert: false }
    );

    if (!site) return res.status(404).json({ success: false, message: 'Website not found' });

    res.status(200).json({ success: true, message: 'Website updated', data: { site } });
  } catch (error) { next(error); }
};

/**
 * @desc  Upload website cover photo
 * @route POST /api/website/:weddingId/cover
 */
const uploadCoverPhoto = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image uploaded' });

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: `wedperfect/websites/${req.params.weddingId}`,
      transformation: [{ width: 1920, height: 1080, crop: 'fill', quality: 80 }],
    });

    const site = await WeddingWebsite.findOneAndUpdate(
      { weddingId: req.params.weddingId },
      { $set: { coverPhoto: { url: result.url, publicId: result.publicId } } },
      { new: true }
    );

    res.status(200).json({ success: true, data: { coverPhoto: result.url, site } });
  } catch (error) { next(error); }
};

/**
 * @desc  Upload gallery photos to website
 * @route POST /api/website/:weddingId/gallery
 */
const uploadGallery = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const uploaded = await Promise.all(
      req.files.map((f) => uploadToCloudinary(f.buffer, {
        folder: `wedperfect/websites/${req.params.weddingId}/gallery`,
        transformation: [{ width: 1200, crop: 'limit', quality: 80 }],
      }))
    );

    const galleryItems = uploaded.map((u, i) => ({
      url: u.url,
      publicId: u.publicId,
      caption: req.body.captions?.[i] || '',
    }));

    const site = await WeddingWebsite.findOneAndUpdate(
      { weddingId: req.params.weddingId },
      { $push: { gallery: { $each: galleryItems } } },
      { new: true }
    );

    res.status(200).json({ success: true, message: 'Photos uploaded', data: { gallery: galleryItems } });
  } catch (error) { next(error); }
};

/**
 * @desc  Publish/unpublish website
 * @route PUT /api/website/:weddingId/publish
 */
const togglePublish = async (req, res, next) => {
  try {
    const { isPublished } = req.body;

    const site = await WeddingWebsite.findOneAndUpdate(
      { weddingId: req.params.weddingId, clientId: req.user._id },
      { $set: { isPublished, publishedAt: isPublished ? new Date() : null } },
      { new: true }
    );

    if (!site) return res.status(404).json({ success: false, message: 'Website not found' });

    res.status(200).json({
      success: true,
      message: isPublished ? `Website published at /w/${site.slug}` : 'Website unpublished',
      data: { site },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Public view of wedding website (by slug)
 * @route GET /api/website/public/:slug
 * @access Public
 */
const getPublicWebsite = async (req, res, next) => {
  try {
    const site = await WeddingWebsite.findOne({ slug: req.params.slug, isPublished: true })
      .populate('weddingId', 'title groomName brideName weddingDate venue')
      .select('-password -clientId');

    if (!site) return res.status(404).json({ success: false, message: 'Website not found or not published' });

    // Increment view count
    await WeddingWebsite.updateOne({ _id: site._id }, { $inc: { viewCount: 1 } });

    res.status(200).json({ success: true, data: { site } });
  } catch (error) { next(error); }
};

module.exports = {
  getWebsite,
  updateWebsite,
  uploadCoverPhoto,
  uploadGallery,
  togglePublish,
  getPublicWebsite,
};
