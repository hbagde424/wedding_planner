const mongoose = require('mongoose');

const weddingWebsiteSchema = new mongoose.Schema({
  weddingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Wedding', required: true, unique: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Customization
  template: { type: String, default: 'classic', enum: ['classic', 'modern', 'rustic', 'minimal', 'floral'] },
  primaryColor: { type: String, default: '#e11d48' },
  fontFamily: { type: String, default: 'Playfair Display' },
  coverPhoto: { url: String, publicId: String },
  // Content sections
  heroText: { type: String, default: '' },
  story: { type: String, default: '' }, // our love story
  events: [{
    name: String, date: Date, time: String, venue: String,
    address: String, notes: String, isMainEvent: { type: Boolean, default: false },
  }],
  gallery: [{ url: String, publicId: String, caption: String }],
  // Travel & Stay
  travelInfo: { type: String },
  hotels: [{
    name: String, address: String, phone: String, website: String, priceRange: String, notes: String,
  }],
  // RSVP settings
  rsvpEnabled: { type: Boolean, default: true },
  rsvpDeadline: { type: Date },
  rsvpMessage: { type: String },
  // Registry
  registry: [{
    storeName: String, url: String, notes: String,
  }],
  // SEO / Publish
  slug: { type: String, unique: true, sparse: true },
  isPublished: { type: Boolean, default: false },
  publishedAt: { type: Date },
  customDomain: { type: String },
  password: { type: String }, // optional password protection
  viewCount: { type: Number, default: 0 },
}, { timestamps: true });

// Indexes for performance
weddingWebsiteSchema.index({ slug: 1 });
weddingWebsiteSchema.index({ weddingId: 1 });

module.exports = mongoose.models.WeddingWebsite || mongoose.model('WeddingWebsite', weddingWebsiteSchema);
