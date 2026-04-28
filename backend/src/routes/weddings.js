const express = require('express');
const router = express.Router();
const {
  createWedding, getMyWeddings, getWeddingById, updateWedding,
  deleteWedding, addTimelineEvent, uploadWeddingPhotos, addCoPlanner,
} = require('../controllers/weddingController');
const { protect } = require('../middleware/auth');
const { clientOrAdmin } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');
const { uploadMultiple } = require('../config/multer');

router.use(protect);

router.route('/')
  .post(clientOrAdmin, createWedding)
  .get(clientOrAdmin, paginate, getMyWeddings);

router.route('/:id')
  .get(getWeddingById)
  .put(updateWedding)
  .delete(deleteWedding);

router.post('/:id/timeline', addTimelineEvent);
router.post('/:id/photos', uploadMultiple.array('photos', 20), uploadWeddingPhotos);
router.post('/:id/co-planner', addCoPlanner);

module.exports = router;
