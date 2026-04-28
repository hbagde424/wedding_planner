const Expense = require('../models/Expense');
const Wedding = require('../models/Wedding');
const { buildPaginationMeta } = require('../middleware/pagination');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

const addExpense = async (req, res, next) => {
  try {
    const expense = await Expense.create(req.body);
    // Update wedding actual budget
    const totalExpenses = await Expense.aggregate([
      { $match: { weddingId: expense.weddingId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    await Wedding.findByIdAndUpdate(expense.weddingId, { actualBudget: totalExpenses[0]?.total || 0 });
    res.status(201).json({ success: true, data: { expense } });
  } catch (error) { next(error); }
};

const getExpensesByWedding = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { category, isPaid } = req.query;
    const query = { weddingId: req.params.weddingId };
    if (category) query.category = category;
    if (isPaid !== undefined) query.isPaid = isPaid === 'true';

    const [expenses, total] = await Promise.all([
      Expense.find(query).populate('vendorId', 'businessName').sort(sort).skip(skip).limit(limit),
      Expense.countDocuments(query),
    ]);

    res.status(200).json({ success: true, data: { expenses, pagination: buildPaginationMeta(total, page, limit) } });
  } catch (error) { next(error); }
};

const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.status(200).json({ success: true, data: { expense } });
  } catch (error) { next(error); }
};

const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    // Update wedding actual budget
    const totalExpenses = await Expense.aggregate([
      { $match: { weddingId: expense.weddingId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    await Wedding.findByIdAndUpdate(expense.weddingId, { actualBudget: totalExpenses[0]?.total || 0 });
    res.status(200).json({ success: true, message: 'Expense deleted' });
  } catch (error) { next(error); }
};

const getBudgetSummary = async (req, res, next) => {
  try {
    const { weddingId } = req.params;
    const wedding = await Wedding.findById(weddingId);
    if (!wedding) return res.status(404).json({ success: false, message: 'Wedding not found' });

    const categoryBreakdown = await Expense.aggregate([
      { $match: { weddingId: require('mongoose').Types.ObjectId.createFromHexString(weddingId) } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          paid: { $sum: { $cond: ['$isPaid', '$amount', 0] } },
          unpaid: { $sum: { $cond: ['$isPaid', 0, '$amount'] } },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const totalSpent = categoryBreakdown.reduce((sum, c) => sum + c.total, 0);
    const totalPaid = categoryBreakdown.reduce((sum, c) => sum + c.paid, 0);

    res.status(200).json({
      success: true,
      data: {
        totalBudget: wedding.budget,
        totalSpent,
        totalPaid,
        totalUnpaid: totalSpent - totalPaid,
        remaining: wedding.budget - totalSpent,
        utilizationPercent: Math.round((totalSpent / wedding.budget) * 100),
        categoryBreakdown,
      },
    });
  } catch (error) { next(error); }
};

const uploadReceipt = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const uploaded = await uploadToCloudinary(req.file.buffer, { folder: 'wedperfect/receipts' });
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { $set: { receiptUrl: uploaded.url, receiptPublicId: uploaded.publicId } },
      { new: true }
    );
    res.status(200).json({ success: true, data: { expense } });
  } catch (error) { next(error); }
};

module.exports = { addExpense, getExpensesByWedding, updateExpense, deleteExpense, getBudgetSummary, uploadReceipt };
