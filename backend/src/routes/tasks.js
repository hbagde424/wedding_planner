const express = require('express');
const router = express.Router();
const { createTask, getTasksByWedding, updateTask, deleteTask, markTaskComplete } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { paginate } = require('../middleware/pagination');

router.use(protect);
router.post('/', createTask);
router.get('/wedding/:weddingId', paginate, getTasksByWedding);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/complete', markTaskComplete);

module.exports = router;
