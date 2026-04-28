const express = require('express');
const router = express.Router();
const { addExpense, getExpensesByWedding, updateExpense, deleteExpense, getBudgetSummary, uploadReceipt } = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');
const { paginate } = require('../middleware/pagination');
const { uploadSingle } = require('../config/multer');

router.use(protect);
router.post('/', addExpense);
router.get('/wedding/:weddingId', paginate, getExpensesByWedding);
router.get('/wedding/:weddingId/summary', getBudgetSummary);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);
router.post('/:id/receipt', uploadSingle.single('receipt'), uploadReceipt);

module.exports = router;
