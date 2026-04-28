const { getIO } = require('../config/socket');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');

/**
 * Initialize booking socket event handlers
 * @param {Socket} socket - Connected socket instance
 */
const initBookingSocket = (socket) => {
  const userId = socket.user?._id?.toString();

  /**
   * Vendor: join their vendor room to receive booking requests
   */
  socket.on('vendor:join', (vendorId) => {
    socket.join(`vendor_${vendorId}`);
  });

  /**
   * Client: join their user room
   */
  socket.on('client:join', () => {
    if (userId) socket.join(`user_${userId}`);
  });

  /**
   * Vendor: acknowledge a booking request (typing / viewing)
   */
  socket.on('booking:viewing', ({ bookingId, vendorId }) => {
    socket.to(`booking_${bookingId}`).emit('booking:vendor_viewing', {
      bookingId,
      vendorId,
      timestamp: new Date(),
    });
  });

  socket.on('disconnect', () => {
    // Cleanup handled by socket.io automatically
  });
};

/**
 * Emit booking status change to all relevant parties
 * Called from bookingController after status update
 */
const emitBookingStatusChange = (bookingId, clientId, vendorUserId, status, data = {}) => {
  try {
    const io = getIO();

    // Notify client
    io.to(`user_${clientId}`).emit('booking:status_changed', {
      bookingId,
      status,
      timestamp: new Date(),
      ...data,
    });

    // Notify vendor
    if (vendorUserId) {
      io.to(`user_${vendorUserId}`).emit('booking:status_changed', {
        bookingId,
        status,
        timestamp: new Date(),
        ...data,
      });
    }
  } catch (e) {
    // Socket not critical
  }
};

/**
 * Emit new booking request to vendor in real-time
 */
const emitNewBookingRequest = (vendorUserId, booking, client) => {
  try {
    const io = getIO();
    io.to(`user_${vendorUserId}`).emit('booking:new_request', {
      booking,
      client: { name: client.name, profileImage: client.profileImage },
      timestamp: new Date(),
    });
  } catch (e) {}
};

/**
 * Emit payment confirmation to client
 */
const emitPaymentConfirmed = (clientId, bookingId, amount) => {
  try {
    const io = getIO();
    io.to(`user_${clientId}`).emit('payment:confirmed', {
      bookingId,
      amount,
      timestamp: new Date(),
    });
  } catch (e) {}
};

module.exports = { initBookingSocket, emitBookingStatusChange, emitNewBookingRequest, emitPaymentConfirmed };
