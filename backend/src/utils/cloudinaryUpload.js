const cloudinary = require('../config/cloudinary');
const logger = require('../config/logger');

/**
 * Upload a single file buffer to Cloudinary
 */
const uploadToCloudinary = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: options.folder || 'wedperfect',
      resource_type: options.resource_type || 'auto',
      transformation: options.transformation || [],
      ...options,
    };

    const uploadStream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error) {
        logger.error(`Cloudinary upload error: ${error.message}`);
        reject(new Error(`Failed to upload file: ${error.message}`));
      } else {
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          size: result.bytes,
        });
      }
    });

    uploadStream.end(buffer);
  });
};

/**
 * Upload multiple files to Cloudinary
 */
const uploadMultipleToCloudinary = async (files, folder = 'wedperfect') => {
  const uploadPromises = files.map((file) =>
    uploadToCloudinary(file.buffer, {
      folder,
      resource_type: file.mimetype.startsWith('video/') ? 'video' : 'auto',
    })
  );
  return Promise.all(uploadPromises);
};

/**
 * Delete a file from Cloudinary by public ID
 */
const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return result;
  } catch (error) {
    logger.error(`Cloudinary delete error: ${error.message}`);
    throw error;
  }
};

/**
 * Delete multiple files from Cloudinary
 */
const deleteMultipleFromCloudinary = async (publicIds) => {
  try {
    const result = await cloudinary.api.delete_resources(publicIds);
    return result;
  } catch (error) {
    logger.error(`Cloudinary bulk delete error: ${error.message}`);
    throw error;
  }
};

/**
 * Get optimized URL for an image
 */
const getOptimizedUrl = (publicId, transformations = {}) => {
  return cloudinary.url(publicId, {
    quality: 'auto',
    fetch_format: 'auto',
    ...transformations,
  });
};

/**
 * Upload image with image optimization (resize, quality)
 */
const uploadProfileImage = async (buffer) => {
  return uploadToCloudinary(buffer, {
    folder: 'wedperfect/profiles',
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face', quality: 'auto' }],
  });
};

module.exports = {
  uploadToCloudinary,
  uploadMultipleToCloudinary,
  deleteFromCloudinary,
  deleteMultipleFromCloudinary,
  getOptimizedUrl,
  uploadProfileImage,
};
