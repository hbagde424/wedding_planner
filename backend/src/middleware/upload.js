const multer = require('multer');
const path = require('path');
const { isAllowedFileType, isAllowedFileSize } = require('../utils/validators');

// Memory storage (upload to Cloudinary, not disk)
const storage = multer.memoryStorage();

/**
 * File filter factory
 * @param {string[]} allowed - Allowed mime types
 * @param {number} maxMB - Max size in MB
 */
const createFileFilter = (allowed, maxMB = 10) => {
  return (req, file, cb) => {
    if (!isAllowedFileType(file.mimetype, allowed)) {
      return cb(new Error(`File type not allowed. Accepted: ${allowed.join(', ')}`), false);
    }
    cb(null, true);
  };
};

// ─── Configured Multer Instances ────────────────────────────────────────────

/** General image upload (JPG, PNG, WEBP) — max 10MB */
const uploadImage = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: createFileFilter(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
});

/** Document upload (PDF, DOC, XLS) — max 20MB */
const uploadDocument = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: createFileFilter([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ]),
});

/** Chat file upload (images + docs + video) — max 50MB */
const uploadChatFile = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: createFileFilter([
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'video/mp4', 'video/quicktime',
    'application/pdf',
    'audio/mpeg', 'audio/ogg',
  ]),
});

/** CSV import (for bulk guest import) */
const uploadCSV = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFileFilter(['text/csv', 'application/vnd.ms-excel']),
});

/** Portfolio/gallery images — max 20MB each, up to 20 files */
const uploadPortfolio = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: createFileFilter(['image/jpeg', 'image/png', 'image/webp']),
});

// ─── Export helpers ──────────────────────────────────────────────────────────

module.exports = {
  /** Single image: req.file */
  singleImage: uploadImage.single('image'),
  /** Single avatar: req.file */
  singleAvatar: uploadImage.single('avatar'),
  /** Single document / receipt: req.file */
  singleDocument: uploadDocument.single('file'),
  /** Single chat file: req.file */
  singleChatFile: uploadChatFile.single('file'),
  /** Single CSV: req.file */
  singleCSV: uploadCSV.single('file'),
  /** Multiple portfolio images: req.files (max 20) */
  multiplePortfolio: uploadPortfolio.array('photos', 20),
  /** Multiple gallery images: req.files (max 30) */
  multipleGallery: uploadImage.array('photos', 30),
  /** Multiple images with any field name: req.files */
  anyImages: uploadImage.any(),
  // Raw multer instances for custom use
  uploadImage,
  uploadDocument,
  uploadChatFile,
  uploadCSV,
  uploadPortfolio,
};
