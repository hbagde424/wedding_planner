const Task = require('../models/Task');
const { buildPaginationMeta } = require('../middleware/pagination');

const createTask = async (req, res, next) => {
  try {
    const task = await Task.create({ ...req.body, weddingId: req.body.weddingId || req.params.weddingId });
    res.status(201).json({ success: true, data: { task } });
  } catch (error) { next(error); }
};

const getTasksByWedding = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { status, priority, category } = req.query;
    const query = { weddingId: req.params.weddingId };
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    const [tasks, total] = await Promise.all([
      Task.find(query).populate('assignedTo', 'name email').sort(sort).skip(skip).limit(limit),
      Task.countDocuments(query),
    ]);
    res.status(200).json({ success: true, data: { tasks, pagination: buildPaginationMeta(total, page, limit) } });
  } catch (error) { next(error); }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.status(200).json({ success: true, data: { task } });
  } catch (error) { next(error); }
};

const deleteTask = async (req, res, next) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (error) { next(error); }
};

const markTaskComplete = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: { status: 'done', completedAt: new Date(), completedBy: req.user._id } },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.status(200).json({ success: true, data: { task } });
  } catch (error) { next(error); }
};

module.exports = { createTask, getTasksByWedding, updateTask, deleteTask, markTaskComplete };
