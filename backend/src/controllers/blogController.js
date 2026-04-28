const Blog = require('../models/Blog');
const { generateSlug } = require('../utils/helpers');
const { buildPaginationMeta } = require('../middleware/pagination');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

const createBlog = async (req, res, next) => {
  try {
    const { title, content, excerpt, category, tags, metaTitle, metaDescription } = req.body;
    let slug = generateSlug(title);
    let count = 1;
    while (await Blog.findOne({ slug })) slug = `${generateSlug(title)}-${count++}`;

    let featuredImage = {};
    if (req.file) {
      const up = await uploadToCloudinary(req.file.buffer, { folder: 'wedperfect/blogs' });
      featuredImage = { url: up.url, publicId: up.publicId };
    }

    const readTime = Math.ceil(content.split(' ').length / 200);
    const blog = await Blog.create({
      title, slug, content, excerpt, category, tags: tags || [],
      featuredImage, authorId: req.user._id, readTime,
      metaTitle, metaDescription,
      isPublished: req.body.isPublished || false,
      publishedAt: req.body.isPublished ? new Date() : null,
    });

    res.status(201).json({ success: true, data: { blog } });
  } catch (error) { next(error); }
};

const getAllBlogs = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { category, search, featured } = req.query;
    const query = { isPublished: true };
    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;
    if (search) query.$text = { $search: search };

    const [blogs, total] = await Promise.all([
      Blog.find(query).populate('authorId', 'name profileImage').select('-content').sort(sort).skip(skip).limit(limit),
      Blog.countDocuments(query),
    ]);
    res.status(200).json({ success: true, data: { blogs, pagination: buildPaginationMeta(total, page, limit) } });
  } catch (error) { next(error); }
};

const getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { slug: req.params.slug, isPublished: true },
      { $inc: { views: 1 } },
      { new: true }
    ).populate('authorId', 'name profileImage');
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, data: { blog } });
  } catch (error) { next(error); }
};

const updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    res.status(200).json({ success: true, data: { blog } });
  } catch (error) { next(error); }
};

const deleteBlog = async (req, res, next) => {
  try {
    await Blog.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Blog deleted' });
  } catch (error) { next(error); }
};

const likeBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    const liked = blog.likes.includes(req.user._id);
    if (liked) {
      blog.likes.pull(req.user._id);
      blog.likeCount = Math.max(0, blog.likeCount - 1);
    } else {
      blog.likes.push(req.user._id);
      blog.likeCount += 1;
    }
    await blog.save();
    res.status(200).json({ success: true, liked: !liked, likeCount: blog.likeCount });
  } catch (error) { next(error); }
};

const addComment = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { userId: req.user._id, content: req.body.content } } },
      { new: true }
    ).populate('comments.userId', 'name profileImage');
    res.status(201).json({ success: true, data: { comments: blog.comments } });
  } catch (error) { next(error); }
};

module.exports = { createBlog, getAllBlogs, getBlogBySlug, updateBlog, deleteBlog, likeBlog, addComment };
