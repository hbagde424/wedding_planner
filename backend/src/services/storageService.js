const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

/**
 * Upload a buffer to Cloudinary
 * @param {Buffer} buffer - File buffer
 * @param {object} options - Cloudinary upload options
 * @returns {Promise<{url, publicId, width, height, format, size}>}
 */
const uploadFile = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: options.resourceType || 'auto',
        folder: options.folder || 'wedperfect/uploads',
        transformation: options.transformation || [],
        quality: options.quality || 'auto',
        fetch_format: 'auto',
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          size: result.bytes,
          resourceType: result.resource_type,
        });
      }
    );

    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
};

/**
 * Upload an image with automatic optimization
 */
const uploadImage = (buffer, folder = 'wedperfect/images', extraOptions = {}) => {
  return uploadFile(buffer, {
    folder,
    resource_type: 'image',
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    ...extraOptions,
  });
};

/**
 * Upload profile avatar (face-cropped, 400x400)
 */
const uploadAvatar = (buffer, userId) => {
  return uploadFile(buffer, {
    folder: `wedperfect/avatars`,
    public_id: `avatar_${userId}_${Date.now()}`,
    resource_type: 'image',
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face', quality: 'auto' }],
  });
};

/**
 * Upload vendor portfolio image
 */
const uploadPortfolioImage = (buffer, vendorId) => {
  return uploadFile(buffer, {
    folder: `wedperfect/vendors/${vendorId}/portfolio`,
    resource_type: 'image',
    transformation: [{ width: 1200, height: 800, crop: 'limit', quality: 'auto:good' }],
  });
};

/**
 * Upload expense receipt (PDF or image)
 */
const uploadReceipt = (buffer, weddingId) => {
  return uploadFile(buffer, {
    folder: `wedperfect/receipts/${weddingId}`,
    resource_type: 'auto',
  });
};

/**
 * Upload chat file (image, document, etc.)
 */
const uploadChatFile = (buffer, roomId) => {
  return uploadFile(buffer, {
    folder: `wedperfect/chat/${roomId}`,
    resource_type: 'auto',
  });
};

/**
 * Delete a file from Cloudinary by publicId
 */
const deleteFile = async (publicId, resourceType = 'image') => {
  if (!publicId) return null;
  try {
    return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (e) {
    console.error('Cloudinary delete error:', e.message);
    return null;
  }
};

/**
 * Delete multiple files
 */
const deleteFiles = async (publicIds, resourceType = 'image') => {
  if (!publicIds || publicIds.length === 0) return;
  return Promise.allSettled(publicIds.map((id) => deleteFile(id, resourceType)));
};

/**
 * Generate a signed URL for private files
 */
const generateSignedUrl = (publicId, expiresInSeconds = 3600) => {
  const timestamp = Math.round(Date.now() / 1000) + expiresInSeconds;
  return cloudinary.url(publicId, { sign_url: true, type: 'authenticated', expires_at: timestamp });
};

/**
 * Get optimized image URL with transformations
 */
const getOptimizedUrl = (publicId, width = 800, height = null, crop = 'limit') => {
  const transform = { width, crop, quality: 'auto', fetch_format: 'auto' };
  if (height) transform.height = height;
  return cloudinary.url(publicId, { transformation: [transform], secure: true });
};

module.exports = {
  uploadFile,
  uploadImage,
  uploadAvatar,
  uploadPortfolioImage,
  uploadReceipt,
  uploadChatFile,
  deleteFile,
  deleteFiles,
  generateSignedUrl,
  getOptimizedUrl,
};
