const Booking = require('../models/Booking');
const Vendor = require('../models/Vendor');
const Wedding = require('../models/Wedding');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const emailService = require('../services/emailService');
const paymentService = require('../services/paymentService');
const { buildPaginationMeta } = require('../middleware/pagination');
const { BOOKING_STATUS } = require('../constants/bookingStatus');
const { generateInvoiceNumber } = require('../utils/helpers');
const { getIO } = require('../config/socket');

/**
 * @desc  Create a booking
 * @route POST /api/bookings
 * @access Private (Client)
 */
const createBooking = async (req, res, next) => {
  try {
    const {
      vendorId, weddingId, serviceType, packageId, eventDate, eventTime,
      venue, amount, specialRequests,
    } = req.body;

    // Validate vendor exists and is approved
    const vendor = await Vendor.findOne({ _id: vendorId, isApproved: true, isDeleted: false });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found or not approved' });

    // Check vendor availability
    const eventDateObj = new Date(eventDate);
    const isBlocked = vendor.availability.some(
      (slot) =>
        slot.isBlocked &&
        new Date(slot.date).toDateString() === eventDateObj.toDateString()
    );

    if (isBlocked) {
      return res.status(409).json({
        success: false,
        message: 'Vendor is not available on the selected date',
      });
    }

    // Validate wedding belongs to user
    const wedding = await Wedding.findOne({ _id: weddingId, userId: req.user._id });
    if (!wedding) return res.status(404).json({ success: false, message: 'Wedding not found' });

    // Calculate amounts
    const platformFeeRate = 0.10; // 10%
    const gstRate = 0.18; // 18%
    const platformFee = Math.round(amount * platformFeeRate);
    const gstAmount = Math.round(amount * gstRate);
    const totalAmount = amount + gstAmount;
    const advancePercentage = vendor.advancePercentage || 30;
    const advanceAmount = Math.round(totalAmount * (advancePercentage / 100));

    const booking = await Booking.create({
      vendorId,
      weddingId,
      clientId: req.user._id,
      serviceType,
      packageId,
      eventDate,
      eventTime,
      venue,
      amount,
      advanceAmount,
      remainingAmount: totalAmount - advanceAmount,
      platformFee,
      gstAmount,
      totalAmount,
      specialRequests,
      status: BOOKING_STATUS.PENDING,
    });

    // Send notification to vendor
    const vendorUser = await require('../models/User').findById(vendor.userId);
    if (vendorUser) {
      await Notification.create({
        userId: vendor.userId,
        title: 'New Booking Request',
        message: `${req.user.name} has requested a booking for ${serviceType} on ${new Date(eventDate).toLocaleDateString()}`,
        type: 'booking_request',
        actionUrl: `/vendor/bookings/${booking._id}`,
        metadata: { bookingId: booking._id },
      });

      // Emit real-time notification
      try {
        const io = getIO();
        io.to(`user_${vendor.userId}`).emit('booking_request', {
          bookingId: booking._id,
          clientName: req.user.name,
          serviceType,
          eventDate,
        });
      } catch (e) {
        // Socket not critical
      }
    }

    // Send confirmation email
    try {
      await emailService.sendBookingConfirmationEmail(booking, req.user, vendor, wedding);
    } catch (e) {}

    await booking.populate([
      { path: 'vendorId', select: 'businessName category' },
      { path: 'weddingId', select: 'title weddingDate' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Booking request sent successfully! Waiting for vendor confirmation.',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get client's bookings
 * @route GET /api/bookings/client
 * @access Private (Client)
 */
const getClientBookings = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { status, weddingId } = req.query;

    const query = { clientId: req.user._id };
    if (status) query.status = status;
    if (weddingId) query.weddingId = weddingId;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('vendorId', 'businessName category coverPhoto rating')
        .populate('weddingId', 'title weddingDate')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: { bookings, pagination: buildPaginationMeta(total, page, limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get vendor's bookings
 * @route GET /api/bookings/vendor
 * @access Private (Vendor)
 */
const getVendorBookings = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { status } = req.query;

    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });

    const query = { vendorId: vendor._id };
    if (status) query.status = status;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('clientId', 'name email phone profileImage')
        .populate('weddingId', 'title weddingDate expectedGuestCount')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: { bookings, pagination: buildPaginationMeta(total, page, limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Update booking status (accept/reject by vendor)
 * @route PUT /api/bookings/:id/status
 * @access Private (Vendor/Admin)
 */
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason, internalNotes } = req.body;

    const booking = await Booking.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('vendorId', 'businessName userId');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Check vendor owns this booking
    if (
      req.user.role === 'vendor' &&
      booking.vendorId.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const allowedTransitions = {
      pending: ['confirmed', 'rejected'],
      confirmed: ['completed', 'cancelled'],
      rescheduled: ['confirmed', 'cancelled'],
    };

    if (!allowedTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition from ${booking.status} to ${status}`,
      });
    }

    const updates = { status };
    if (status === 'confirmed') updates.acceptedAt = new Date();
    if (status === 'completed') updates.completedAt = new Date();
    if (status === 'rejected') {
      updates.rejectionReason = rejectionReason;
    }
    if (internalNotes) updates.internalNotes = internalNotes;

    await booking.updateOne({ $set: updates });

    // Notify client
    await Notification.create({
      userId: booking.clientId._id,
      title: `Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your booking with ${booking.vendorId.businessName} has been ${status}`,
      type: status === 'confirmed' ? 'booking_accepted' : 'booking_rejected',
      actionUrl: `/client/bookings/${booking._id}`,
      metadata: { bookingId: booking._id },
    });

    // If confirmed and booking needs to block vendor calendar
    if (status === 'confirmed') {
      await Vendor.updateOne(
        { _id: booking.vendorId._id },
        {
          $push: {
            availability: {
              date: booking.eventDate,
              isBlocked: true,
              reason: 'Booking confirmed',
              bookingId: booking._id,
            },
          },
        }
      );
    }

    res.status(200).json({
      success: true,
      message: `Booking ${status} successfully`,
      data: { booking: { ...booking.toObject(), status } },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Cancel booking
 * @route DELETE /api/bookings/:id/cancel
 * @access Private
 */
const cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const isClient = booking.clientId.toString() === req.user._id.toString();
    const isVendor = req.user.role === 'vendor';
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isVendor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Booking is already ${booking.status}`,
      });
    }

    await booking.updateOne({
      $set: {
        status: BOOKING_STATUS.CANCELLED,
        cancellationReason: reason,
        cancelledBy: isClient ? 'client' : isVendor ? 'vendor' : 'admin',
        cancelledAt: new Date(),
      },
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc  Get single booking
 * @route GET /api/bookings/:id
 * @access Private
 */
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vendorId', 'businessName category coverPhoto contact rating advancePercentage cancellationPolicy')
      .populate('clientId', 'name email phone profileImage')
      .populate('weddingId', 'title weddingDate');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    res.status(200).json({ success: true, data: { booking } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getClientBookings,
  getVendorBookings,
  updateBookingStatus,
  cancelBooking,
  getBookingById,
};
