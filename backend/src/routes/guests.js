const express = require('express');
const router = express.Router();
const {
  getGuestsByWedding, addGuest, updateGuest, deleteGuest,
  updateRSVP, sendInvitation, bulkImportGuests, exportGuests, publicRSVP,
} = require('../controllers/guestController');
const { protect } = require('../middleware/auth');
const { clientOrAdmin } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');

// Public RSVP (no auth)
router.put('/rsvp/:token', publicRSVP);

// Protected routes
router.use(protect);

router.get('/wedding/:weddingId', paginate, getGuestsByWedding);
router.get('/wedding/:weddingId/export', exportGuests);
router.post('/', clientOrAdmin, addGuest);
router.post('/bulk-import', clientOrAdmin, bulkImportGuests);
router.put('/:id', clientOrAdmin, updateGuest);
router.patch('/:id/rsvp', updateRSVP);
router.delete('/:id', clientOrAdmin, deleteGuest);
router.post('/:id/send-invite', clientOrAdmin, sendInvitation);

module.exports = router;
