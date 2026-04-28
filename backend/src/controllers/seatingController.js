const Guest = require('../models/Guest');

/**
 * @desc  Get seating layout for a wedding
 * @route GET /api/seating/:weddingId
 */
const getSeatingLayout = async (req, res, next) => {
  try {
    const guests = await Guest.find({
      weddingId: req.params.weddingId,
      isDeleted: false,
    }).select('name tableNumber seatNumber rsvpStatus mealPreference side relation _id');

    // Build table map
    const tables = {};
    const unassigned = [];

    guests.forEach((g) => {
      if (g.tableNumber != null) {
        const key = String(g.tableNumber);
        if (!tables[key]) tables[key] = { tableNumber: Number(key), guests: [] };
        tables[key].guests.push({
          guestId: g._id,
          name: g.name,
          seatNumber: g.seatNumber,
          rsvpStatus: g.rsvpStatus,
          mealPreference: g.mealPreference,
          side: g.side,
        });
      } else {
        unassigned.push({ guestId: g._id, name: g.name, rsvpStatus: g.rsvpStatus, side: g.side });
      }
    });

    // Sort tables and seats
    const tableList = Object.values(tables).sort((a, b) => a.tableNumber - b.tableNumber);
    tableList.forEach((t) => {
      t.guests.sort((a, b) => (a.seatNumber || 999) - (b.seatNumber || 999));
    });

    res.status(200).json({
      success: true,
      data: {
        tables: tableList,
        unassigned,
        totalGuests: guests.length,
        seatedGuests: guests.length - unassigned.length,
        tableCount: tableList.length,
      },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Assign single guest to a table/seat
 * @route PUT /api/seating/assign
 */
const assignGuestToSeat = async (req, res, next) => {
  try {
    const { guestId, tableNumber, seatNumber } = req.body;

    const guest = await Guest.findByIdAndUpdate(
      guestId,
      { $set: { tableNumber: tableNumber || null, seatNumber: seatNumber || null } },
      { new: true }
    );

    if (!guest) return res.status(404).json({ success: false, message: 'Guest not found' });

    res.status(200).json({ success: true, data: { guest } });
  } catch (error) { next(error); }
};

/**
 * @desc  Bulk update seating assignments
 * @route POST /api/seating/bulk-assign
 */
const bulkAssign = async (req, res, next) => {
  try {
    const { assignments } = req.body;
    // assignments: [{ guestId, tableNumber, seatNumber }]

    if (!assignments || !Array.isArray(assignments)) {
      return res.status(400).json({ success: false, message: 'assignments array required' });
    }

    const ops = assignments.map((a) => ({
      updateOne: {
        filter: { _id: a.guestId },
        update: { $set: { tableNumber: a.tableNumber, seatNumber: a.seatNumber } },
      },
    }));

    const result = await Guest.bulkWrite(ops);

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} seating assignments updated`,
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Remove guest from seating
 * @route DELETE /api/seating/unassign/:guestId
 */
const unassignGuest = async (req, res, next) => {
  try {
    const guest = await Guest.findByIdAndUpdate(
      req.params.guestId,
      { $unset: { tableNumber: 1, seatNumber: 1 } },
      { new: true }
    );
    if (!guest) return res.status(404).json({ success: false, message: 'Guest not found' });
    res.status(200).json({ success: true, message: 'Guest unassigned from seat', data: { guest } });
  } catch (error) { next(error); }
};

/**
 * @desc  Auto-assign guests to tables
 * @route POST /api/seating/:weddingId/auto-assign
 */
const autoAssignSeating = async (req, res, next) => {
  try {
    const { guestsPerTable = 8, groupBySide = false } = req.body;

    const guests = await Guest.find({
      weddingId: req.params.weddingId,
      isDeleted: false,
      rsvpStatus: { $in: ['confirmed', 'maybe'] },
    }).sort({ side: 1, name: 1 });

    let tableNumber = 1;
    let seatNumber = 1;

    const ops = guests.map((guest, index) => {
      const tNum = Math.floor(index / guestsPerTable) + 1;
      const sNum = (index % guestsPerTable) + 1;

      return {
        updateOne: {
          filter: { _id: guest._id },
          update: { $set: { tableNumber: tNum, seatNumber: sNum } },
        },
      };
    });

    await Guest.bulkWrite(ops);

    res.status(200).json({
      success: true,
      message: `Auto-assigned ${guests.length} guests to ${Math.ceil(guests.length / guestsPerTable)} tables`,
    });
  } catch (error) { next(error); }
};

module.exports = {
  getSeatingLayout,
  assignGuestToSeat,
  bulkAssign,
  unassignGuest,
  autoAssignSeating,
};
