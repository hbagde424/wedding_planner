const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, maxlength: 1000 },
  isApproved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
    },
    content: { type: String, required: true },
    excerpt: { type: String, maxlength: 500 },
    featuredImage: { url: String, publicId: String, altText: String },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: [
        'planning_tips', 'Planning Tips',
        'vendor_stories', 'Vendors',
        'real_weddings', 'Real Weddings',
        'trends', 'Trends',
        'budget', 'Budget',
        'decor', 'Decor',
        'other', 'Other',
      ],
      default: 'other',
    },
    tags: [String],
    views: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    likeCount: { type: Number, default: 0 },
    comments: [commentSchema],
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
    isFeatured: { type: Boolean, default: false },
    readTime: { type: Number, default: 5 }, // minutes
    // SEO
    metaTitle: { type: String, maxlength: 60 },
    metaDescription: { type: String, maxlength: 160 },
    canonicalUrl: { type: String },
  },
  { timestamps: true }
);

blogSchema.index({ slug: 1 });
blogSchema.index({ category: 1, isPublished: 1 });
blogSchema.index({ publishedAt: -1 });
blogSchema.index({ title: 'text', content: 'text', tags: 'text' });

const Blog = mongoose.model('Blog', blogSchema);

module.exports = Blog;
