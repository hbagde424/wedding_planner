const express = require('express');
const router = express.Router();
const Itinerary = require('../models/Itinerary');
const { protect } = require('../middleware/auth');
const { clientOrAdmin } = require('../middleware/roleCheck');
const { generateRandomToken } = require('../utils/generateToken');

router.use(protect);

// Get itinerary (create if not exists)
router.get('/:weddingId', async (req, res, next) => {
  try {
    let itinerary = await Itinerary.findOne({ weddingId: req.params.weddingId });

    if (!itinerary) {
      // Auto-create with wedding date
      const Wedding = require('../models/Wedding');
      const wedding = await Wedding.findById(req.params.weddingId);
      itinerary = await Itinerary.create({
        weddingId: req.params.weddingId,
        clientId: req.user._id,
        days: wedding?.weddingDate ? [{
          date: wedding.weddingDate,
          dayLabel: 'Wedding Day',
          events: [
            { time: '08:00 AM', title: 'Preparation begins', category: 'other' },
            { time: '11:00 AM', title: 'Photography begins', category: 'photography' },
            { time: '02:00 PM', title: 'Wedding Ceremony', category: 'ceremony' },
            { time: '07:00 PM', title: 'Reception starts', category: 'reception' },
          ],
        }] : [],
      });
    }

    res.status(200).json({ success: true, data: { itinerary } });
  } catch (error) { next(error); }
});

// Update full itinerary
router.put('/:weddingId', clientOrAdmin, async (req, res, next) => {
  try {
    const { days, vendorContacts, generalNotes } = req.body;

    const itinerary = await Itinerary.findOneAndUpdate(
      { weddingId: req.params.weddingId, clientId: req.user._id },
      { $set: { days, vendorContacts, generalNotes } },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, data: { itinerary } });
  } catch (error) { next(error); }
});

// Add event to a day
router.post('/:weddingId/days/:dayIndex/events', clientOrAdmin, async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOne({ weddingId: req.params.weddingId });
    if (!itinerary) return res.status(404).json({ success: false, message: 'Itinerary not found' });

    const dayIdx = parseInt(req.params.dayIndex);
    if (!itinerary.days[dayIdx]) return res.status(400).json({ success: false, message: 'Day not found' });

    itinerary.days[dayIdx].events.push(req.body);
    // Sort by time
    itinerary.days[dayIdx].events.sort((a, b) => a.time.localeCompare(b.time));
    await itinerary.save();

    res.status(201).json({ success: true, data: { itinerary } });
  } catch (error) { next(error); }
});

// Add a new day
router.post('/:weddingId/days', clientOrAdmin, async (req, res, next) => {
  try {
    const { date, dayLabel, events } = req.body;
    const itinerary = await Itinerary.findOneAndUpdate(
      { weddingId: req.params.weddingId },
      { $push: { days: { date, dayLabel, events: events || [] } } },
      { new: true }
    );
    res.status(201).json({ success: true, data: { itinerary } });
  } catch (error) { next(error); }
});

// Generate share link
router.post('/:weddingId/share', clientOrAdmin, async (req, res, next) => {
  try {
    const shareToken = generateRandomToken(16);
    const itinerary = await Itinerary.findOneAndUpdate(
      { weddingId: req.params.weddingId },
      { $set: { isShared: true, shareToken } },
      { new: true }
    );
    const shareUrl = `${process.env.FRONTEND_URL}/itinerary/shared/${shareToken}`;
    res.status(200).json({ success: true, data: { shareUrl, shareToken } });
  } catch (error) { next(error); }
});

// Public view by share token
router.get('/shared/:token', async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOne({ shareToken: req.params.token, isShared: true })
      .populate('weddingId', 'title groomName brideName weddingDate venue');
    if (!itinerary) return res.status(404).json({ success: false, message: 'Itinerary not found' });
    res.status(200).json({ success: true, data: { itinerary } });
  } catch (error) { next(error); }
});

module.exports = router;
