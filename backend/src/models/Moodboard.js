const mongoose = require('mongoose');

const moodboardSchema = new mongoose.Schema({
  weddingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wedding',
    required: true,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    default: 'My Wedding Moodboard',
  },
  description: {
    type: String,
    trim: true,
  },
  // Main inspiration images
  items: [{
    url: String,
    publicId: String,
    note: String,
    tags: [String],
    sourceUrl: String, // e.g. Pinterest link
    addedAt: { type: Date, default: Date.now },
  }],
  // Color Palette
  colors: [{
    hex: String,
    name: String,
  }],
  // Font/Typography ideas
  fonts: [{
    name: String,
    category: { type: String, enum: ['heading', 'body', 'accent'] },
  }],
  isShared: {
    type: Boolean,
    default: false,
  },
  shareToken: String,
}, { timestamps: true });

// Index for quick lookup
moodboardSchema.index({ weddingId: 1 });
moodboardSchema.index({ clientId: 1 });

module.exports = mongoose.model('Moodboard', moodboardSchema);
