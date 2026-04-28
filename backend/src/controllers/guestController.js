const Guest = require('../models/Guest');
const Notification = require('../models/Notification');
const emailService = require('../services/emailService');
const { buildPaginationMeta } = require('../middleware/pagination');
const { generateRandomToken } = require('../utils/generateToken');

/**
 * @desc  Get all guests for a wedding
 * @route GET /api/guests/wedding/:weddingId
 */
const getGuestsByWedding = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { rsvpStatus, side, search, mealPreference } = req.query;

    const query = { weddingId: req.params.weddingId, isDeleted: false };
    if (rsvpStatus) query.rsvpStatus = rsvpStatus;
    if (side) query.side = side;
    if (mealPreference) query.mealPreference = mealPreference;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const [guests, total] = await Promise.all([
      Guest.find(query).sort(sort).skip(skip).limit(limit),
      Guest.countDocuments(query),
    ]);

    // RSVP summary
    const rsvpSummary = await Guest.aggregate([
      { $match: { weddingId: require('mongoose').Types.ObjectId(req.params.weddingId), isDeleted: false } },
      { $group: { _id: '$rsvpStatus', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        guests,
        rsvpSummary: rsvpSummary.reduce((acc, r) => { acc[r._id] = r.count; return acc; }, {}),
        pagination: buildPaginationMeta(total, page, limit),
      },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Add a guest
 * @route POST /api/guests
 */
const addGuest = async (req, res, next) => {
  try {
    const { weddingId, name, email, phone, relation, side, rsvpStatus, mealPreference, tableNumber, seatNumber, notes, plusOnes } = req.body;

    // Generate RSVP token for guest portal
    const rsvpToken = generateRandomToken(12);

    const guest = await Guest.create({
      weddingId,
      clientId: req.user._id,
      name, email, phone, relation, side,
      rsvpStatus: rsvpStatus || 'pending',
      mealPreference, tableNumber, seatNumber, notes,
      plusOnes: plusOnes || 0,
      rsvpToken,
    });

    res.status(201).json({ success: true, data: { guest } });
  } catch (error) { next(error); }
};

/**
 * @desc  Update guest
 * @route PUT /api/guests/:id
 */
const updateGuest = async (req, res, next) => {
  try {
    const guest = await Guest.findOneAndUpdate(
      { _id: req.params.id, clientId: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!guest) return res.status(404).json({ success: false, message: 'Guest not found' });
    res.status(200).json({ success: true, data: { guest } });
  } catch (error) { next(error); }
};

/**
 * @desc  Delete guest
 * @route DELETE /api/guests/:id
 */
const deleteGuest = async (req, res, next) => {
  try {
    await Guest.findOneAndUpdate(
      { _id: req.params.id, clientId: req.user._id },
      { $set: { isDeleted: true } }
    );
    res.status(200).json({ success: true, message: 'Guest removed' });
  } catch (error) { next(error); }
};

/**
 * @desc  Update guest RSVP
 * @route PATCH /api/guests/:id/rsvp
 */
const updateRSVP = async (req, res, next) => {
  try {
    const { rsvpStatus, mealPreference, dietaryRestrictions } = req.body;
    const guest = await Guest.findByIdAndUpdate(
      req.params.id,
      { $set: { rsvpStatus, mealPreference, dietaryRestrictions, rsvpUpdatedAt: new Date() } },
      { new: true }
    );
    if (!guest) return res.status(404).json({ success: false, message: 'Guest not found' });
    res.status(200).json({ success: true, data: { guest } });
  } catch (error) { next(error); }
};

/**
 * @desc  Send invitation email to a guest
 * @route POST /api/guests/:id/send-invite
 */
const sendInvitation = async (req, res, next) => {
  try {
    const guest = await Guest.findById(req.params.id).populate('weddingId');
    if (!guest) return res.status(404).json({ success: false, message: 'Guest not found' });
    if (!guest.email) return res.status(400).json({ success: false, message: 'Guest has no email address' });

    const rsvpUrl = `${process.env.FRONTEND_URL}/rsvp/${guest.rsvpToken}`;

    await emailService.sendEmail({
      to: guest.email,
      subject: `You're Invited! ${guest.weddingId?.title || 'Wedding Invitation'}`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #fdf8f0; padding: 40px; border-radius: 12px;">
          <h1 style="color: #e11d48; text-align: center;">💍 You're Invited!</h1>
          <p style="font-size: 1.1rem; color: #333;">Dear <strong>${guest.name}</strong>,</p>
          <p style="color: #555;">We joyfully invite you to celebrate with us at <strong>${guest.weddingId?.title || 'our wedding'}</strong>.</p>
          ${guest.weddingId?.weddingDate ? `<p><strong>Date:</strong> ${new Date(guest.weddingId.weddingDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>` : ''}
          ${guest.weddingId?.venue ? `<p><strong>Venue:</strong> ${guest.weddingId.venue}</p>` : ''}
          <div style="text-align: center; margin: 30px 0;">
            <a href="${rsvpUrl}" style="background: linear-gradient(135deg, #e11d48, #7c3aed); color: white; padding: 14px 32px; border-radius: 50px; text-decoration: none; font-weight: bold; font-size: 1rem;">
              RSVP Now
            </a>
          </div>
          <p style="color: #888; font-size: 0.85rem; text-align: center;">Please RSVP by clicking the button above. We can't wait to celebrate with you!</p>
        </div>
      `,
    });

    await Guest.findByIdAndUpdate(guest._id, {
      $set: { invitationSentAt: new Date(), rsvpStatus: guest.rsvpStatus === 'pending' ? 'pending' : guest.rsvpStatus },
    });

    res.status(200).json({ success: true, message: `Invitation sent to ${guest.email}` });
  } catch (error) { next(error); }
};

/**
 * @desc  Bulk import guests from CSV data
 * @route POST /api/guests/bulk-import
 */
const bulkImportGuests = async (req, res, next) => {
  try {
    const { weddingId, guests } = req.body;
    if (!guests || !Array.isArray(guests)) {
      return res.status(400).json({ success: false, message: 'guests array is required' });
    }

    const guestsToInsert = guests.map((g) => ({
      ...g,
      weddingId,
      clientId: req.user._id,
      rsvpToken: generateRandomToken(12),
      rsvpStatus: g.rsvpStatus || 'pending',
    }));

    const result = await Guest.insertMany(guestsToInsert, { ordered: false });

    res.status(201).json({
      success: true,
      message: `${result.length} guests imported`,
      data: { count: result.length },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Export guests as JSON (for CSV conversion on frontend)
 * @route GET /api/guests/wedding/:weddingId/export
 */
const exportGuests = async (req, res, next) => {
  try {
    const guests = await Guest.find({ weddingId: req.params.weddingId, isDeleted: false })
      .select('name email phone relation side rsvpStatus mealPreference tableNumber seatNumber notes plusOnes');

    // Build CSV
    const headers = ['Name', 'Email', 'Phone', 'Relation', 'Side', 'RSVP Status', 'Meal Preference', 'Table No', 'Seat No', 'Plus Ones', 'Notes'];
    const rows = guests.map((g) => [
      g.name, g.email || '', g.phone || '', g.relation || '', g.side || '',
      g.rsvpStatus, g.mealPreference || '', g.tableNumber || '', g.seatNumber || '',
      g.plusOnes || 0, g.notes || '',
    ]);

    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="guests-${req.params.weddingId}.csv"`);
    res.status(200).send(csv);
  } catch (error) { next(error); }
};

/**
 * @desc  Public RSVP update (no auth required, uses token)
 * @route PUT /api/guests/rsvp/:token
 */
const publicRSVP = async (req, res, next) => {
  try {
    const { rsvpStatus, mealPreference, dietaryRestrictions } = req.body;

    const guest = await Guest.findOneAndUpdate(
      { rsvpToken: req.params.token },
      { $set: { rsvpStatus, mealPreference, dietaryRestrictions, rsvpUpdatedAt: new Date() } },
      { new: true }
    ).populate('weddingId', 'title groomName brideName weddingDate venue');

    if (!guest) return res.status(404).json({ success: false, message: 'Invalid RSVP link' });

    res.status(200).json({
      success: true,
      message: `RSVP ${rsvpStatus === 'confirmed' ? 'confirmed! We look forward to seeing you!' : 'submitted. Thank you!'}`,
      data: { guest: { name: guest.name, rsvpStatus: guest.rsvpStatus }, wedding: guest.weddingId },
    });
  } catch (error) { next(error); }
};

module.exports = {
  getGuestsByWedding,
  addGuest,
  updateGuest,
  deleteGuest,
  updateRSVP,
  sendInvitation,
  bulkImportGuests,
  exportGuests,
  publicRSVP,
};
