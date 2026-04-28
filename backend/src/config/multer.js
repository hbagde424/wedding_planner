const multer = require('multer');
const path = require('path');

// Use memory storage - files streamed to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    image: /jpeg|jpg|png|gif|webp|svg/,
    video: /mp4|avi|mov|wmv|flv/,
    document: /pdf|doc|docx|xls|xlsx|csv|txt/,
  };

  const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
  const mimetype = file.mimetype;

  const isImage = allowedTypes.image.test(ext) || mimetype.startsWith('image/');
  const isVideo = allowedTypes.video.test(ext) || mimetype.startsWith('video/');
  const isDoc = allowedTypes.document.test(ext) || 
    mimetype === 'application/pdf' || 
    mimetype.includes('spreadsheet') || 
    mimetype.includes('document') ||
    mimetype === 'text/csv';

  if (isImage || isVideo || isDoc) {
    cb(null, true);
  } else {
    cb(new Error(`File type .${ext} is not allowed`), false);
  }
};

// Single file upload (10MB limit)
const uploadSingle = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Multiple files (max 20, 10MB each)
const uploadMultiple = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Profile image only (2MB limit)
const uploadProfileImage = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for profile photos'), false);
    }
  },
  limits: { fileSize: 2 * 1024 * 1024 },
});

module.exports = {
  uploadSingle,
  uploadMultiple,
  uploadProfileImage,
};
