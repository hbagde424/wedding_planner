const express = require('express');
const router = express.Router();
const {
  getSeatingLayout, assignGuestToSeat, bulkAssign, unassignGuest, autoAssignSeating,
} = require('../controllers/seatingController');
const { protect } = require('../middleware/auth');
const { clientOrAdmin } = require('../middleware/roleCheck');

router.use(protect);

router.get('/:weddingId', getSeatingLayout);
router.put('/assign', clientOrAdmin, assignGuestToSeat);
router.post('/bulk-assign', clientOrAdmin, bulkAssign);
router.delete('/unassign/:guestId', clientOrAdmin, unassignGuest);
router.post('/:weddingId/auto-assign', clientOrAdmin, autoAssignSeating);

module.exports = router;
