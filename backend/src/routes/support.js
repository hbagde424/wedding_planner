const express = require('express');
const router = express.Router();
const {
  createTicket, getTickets, getTicketById, replyToTicket, updateTicketStatus, getTicketStats,
} = require('../controllers/supportController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');

router.use(protect);

router.post('/tickets', createTicket);
router.get('/tickets', paginate, getTickets);
router.get('/stats', adminOnly, getTicketStats);
router.get('/tickets/:id', getTicketById);
router.post('/tickets/:id/reply', replyToTicket);
router.put('/tickets/:id/status', updateTicketStatus);

module.exports = router;
