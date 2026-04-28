const User = require('../models/User');
const Wedding = require('../models/Wedding');
const Vendor = require('../models/Vendor');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Task = require('../models/Task');
const Guest = require('../models/Guest');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const { buildPaginationMeta } = require('../middleware/pagination');

// =================== CLIENT DASHBOARD ===================
const getClientDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const weddings = await Wedding.find({ userId, isDeleted: false }).sort({ weddingDate: 1 });

    if (!weddings.length) {
      return res.status(200).json({ success: true, data: { weddings: [], stats: null } });
    }

    const weddingIds = weddings.map((w) => w._id);

    const [tasks, guests, expenses, bookings, notifications] = await Promise.all([
      Task.find({ weddingId: { $in: weddingIds }, status: { $ne: 'done' } }).sort({ dueDate: 1 }).limit(5),
      Guest.aggregate([
        { $match: { weddingId: { $in: weddingIds } } },
        { $group: { _id: '$rsvpStatus', count: { $sum: 1 } } },
      ]),
      Expense.aggregate([
        { $match: { weddingId: { $in: weddingIds } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
      ]),
      Booking.find({ clientId: userId }).sort({ createdAt: -1 }).limit(5).populate('vendorId', 'businessName category'),
      Notification.find({ userId, isRead: false }).sort({ createdAt: -1 }).limit(10),
    ]);

    const totalExpenses = expenses.reduce((sum, e) => sum + e.total, 0);
    const primaryWedding = weddings[0];

    res.status(200).json({
      success: true,
      data: {
        weddings,
        primaryWedding,
        stats: {
          totalWeddings: weddings.length,
          daysUntilWedding: primaryWedding?.daysUntilWedding,
          totalExpenses,
          budgetUtilization: primaryWedding ? Math.round((totalExpenses / primaryWedding.budget) * 100) : 0,
          guestStats: guests,
          recentTasks: tasks,
          recentBookings: bookings,
          unreadNotifications: notifications.length,
        },
        expenseBreakdown: expenses,
      },
    });
  } catch (error) { next(error); }
};

// Importing Expense inline since it's needed
const Expense = require('../models/Expense');

// =================== VENDOR DASHBOARD ===================
const getVendorDashboard = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });

    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalBookings, pendingBookings, confirmedBookings, completedBookings,
      monthlyBookings, recentPayments,
    ] = await Promise.all([
      Booking.countDocuments({ vendorId: vendor._id }),
      Booking.countDocuments({ vendorId: vendor._id, status: 'pending' }),
      Booking.countDocuments({ vendorId: vendor._id, status: 'confirmed' }),
      Booking.countDocuments({ vendorId: vendor._id, status: 'completed' }),
      Booking.countDocuments({ vendorId: vendor._id, createdAt: { $gte: firstOfMonth } }),
      Payment.find({ vendorId: vendor._id, status: 'success' }).sort({ createdAt: -1 }).limit(5),
    ]);

    // Monthly revenue chart
    const revenueChart = await Payment.aggregate([
      { $match: { vendorId: vendor._id, status: 'success' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        vendor,
        stats: {
          totalBookings,
          pendingBookings,
          confirmedBookings,
          completedBookings,
          monthlyBookings,
          rating: vendor.rating,
          ratingCount: vendor.ratingCount,
          totalEarnings: vendor.totalEarnings,
          pendingPayout: vendor.pendingPayout,
        },
        revenueChart,
        recentPayments,
      },
    });
  } catch (error) { next(error); }
};

// =================== ADMIN DASHBOARD ===================
const getAdminDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalUsers, totalVendors, totalWeddings, totalBookings,
      monthlyRevenue, pendingVendors, openTickets,
      userGrowth, revenueChart,
    ] = await Promise.all([
      User.countDocuments({ role: 'client', isActive: true }),
      Vendor.countDocuments({ isApproved: true }),
      Wedding.countDocuments({ isDeleted: false }),
      Booking.countDocuments({}),
      Payment.aggregate([
        { $match: { status: 'success', createdAt: { $gte: firstOfMonth } } },
        { $group: { _id: null, total: { $sum: '$platformFee' } } },
      ]),
      Vendor.countDocuments({ isApproved: false }),
      require('../models/SupportTicket').countDocuments({ status: { $in: ['open', 'in_progress'] } }),
      User.aggregate([
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Payment.aggregate([
        { $match: { status: 'success' } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            revenue: { $sum: '$platformFee' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalVendors,
          totalWeddings,
          totalBookings,
          monthlyRevenue: monthlyRevenue[0]?.total || 0,
          pendingVendors,
          openTickets,
        },
        userGrowth,
        revenueChart,
      },
    });
  } catch (error) { next(error); }
};

module.exports = { getClientDashboard, getVendorDashboard, getAdminDashboard };
