const mongoose = require('mongoose');
const Wedding = require('../models/Wedding');
const Guest = require('../models/Guest');
const Expense = require('../models/Expense');
const Task = require('../models/Task');
const Booking = require('../models/Booking');
const Vendor = require('../models/Vendor');
const Payment = require('../models/Payment');

/**
 * @desc  Generate wedding overview report
 * @route GET /api/reports/wedding/:id/overview
 */
const getWeddingOverview = async (req, res, next) => {
  try {
    const weddingId = req.params.id;

    const [wedding, guestStats, taskStats, expenseStats, bookings] = await Promise.all([
      Wedding.findById(weddingId),
      Guest.aggregate([
        { $match: { weddingId: mongoose.Types.ObjectId(weddingId), isDeleted: false } },
        { $group: { _id: '$rsvpStatus', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { weddingId: mongoose.Types.ObjectId(weddingId) } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Expense.aggregate([
        { $match: { weddingId: mongoose.Types.ObjectId(weddingId) } },
        {
          $group: {
            _id: '$category',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
      Booking.find({ weddingId }).populate('vendorId', 'businessName category'),
    ]);

    if (!wedding) return res.status(404).json({ success: false, message: 'Wedding not found' });

    const totalExpenses = expenseStats.reduce((sum, e) => sum + e.total, 0);
    const totalGuests = guestStats.reduce((sum, g) => sum + g.count, 0);
    const confirmedGuests = guestStats.find((g) => g._id === 'confirmed')?.count || 0;
    const totalTasks = taskStats.reduce((sum, t) => sum + t.count, 0);
    const completedTasks = taskStats.find((t) => t._id === 'done')?.count || 0;

    const daysLeft = Math.max(0, Math.ceil((new Date(wedding.weddingDate) - new Date()) / (1000 * 60 * 60 * 24)));

    res.status(200).json({
      success: true,
      data: {
        wedding: {
          title: wedding.title,
          weddingDate: wedding.weddingDate,
          daysLeft,
          venue: wedding.venue,
          budget: wedding.budget,
          groomName: wedding.groomName,
          brideName: wedding.brideName,
        },
        guests: {
          total: totalGuests,
          confirmed: confirmedGuests,
          pending: guestStats.find((g) => g._id === 'pending')?.count || 0,
          declined: guestStats.find((g) => g._id === 'declined')?.count || 0,
          maybe: guestStats.find((g) => g._id === 'maybe')?.count || 0,
          confirmationRate: totalGuests ? Math.round((confirmedGuests / totalGuests) * 100) : 0,
        },
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          inProgress: taskStats.find((t) => t._id === 'in_progress')?.count || 0,
          todo: taskStats.find((t) => t._id === 'todo')?.count || 0,
          completionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
        },
        budget: {
          total: wedding.budget || 0,
          spent: totalExpenses,
          remaining: (wedding.budget || 0) - totalExpenses,
          utilizationRate: wedding.budget ? Math.round((totalExpenses / wedding.budget) * 100) : 0,
          categoryBreakdown: expenseStats,
        },
        bookings: {
          total: bookings.length,
          confirmed: bookings.filter((b) => b.status === 'confirmed').length,
          pending: bookings.filter((b) => b.status === 'pending').length,
          vendors: bookings.map((b) => ({
            name: b.vendorId?.businessName,
            category: b.vendorId?.category,
            status: b.status,
            amount: b.totalAmount,
          })),
        },
      },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Generate expense report by category
 * @route GET /api/reports/wedding/:id/expenses
 */
const getExpenseReport = async (req, res, next) => {
  try {
    const weddingId = req.params.id;
    const { startDate, endDate, groupBy = 'category' } = req.query;

    const matchQuery = { weddingId: mongoose.Types.ObjectId(weddingId) };
    if (startDate) matchQuery.date = { $gte: new Date(startDate) };
    if (endDate) matchQuery.date = { ...matchQuery.date, $lte: new Date(endDate) };

    const groupField = groupBy === 'paidStatus' ? '$paidStatus' : groupBy === 'vendor' ? '$vendor' : '$category';

    const [breakdown, trend, paidStatusSummary] = await Promise.all([
      Expense.aggregate([
        { $match: matchQuery },
        { $group: { _id: groupField, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
      Expense.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: { year: { $year: '$date' }, month: { $month: '$date' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Expense.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$paidStatus', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
    ]);

    const totalSpent = breakdown.reduce((s, b) => s + b.total, 0);

    res.status(200).json({
      success: true,
      data: { totalSpent, breakdown, trend, paidStatusSummary },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Generate guest report
 * @route GET /api/reports/wedding/:id/guests
 */
const getGuestReport = async (req, res, next) => {
  try {
    const weddingId = req.params.id;

    const [byRsvp, bySide, byMeal, guestList] = await Promise.all([
      Guest.aggregate([
        { $match: { weddingId: mongoose.Types.ObjectId(weddingId), isDeleted: false } },
        { $group: { _id: '$rsvpStatus', count: { $sum: 1 }, plusOnesTotal: { $sum: '$plusOnes' } } },
      ]),
      Guest.aggregate([
        { $match: { weddingId: mongoose.Types.ObjectId(weddingId), isDeleted: false } },
        { $group: { _id: '$side', count: { $sum: 1 } } },
      ]),
      Guest.aggregate([
        { $match: { weddingId: mongoose.Types.ObjectId(weddingId), isDeleted: false, mealPreference: { $exists: true, $ne: '' } } },
        { $group: { _id: '$mealPreference', count: { $sum: 1 } } },
      ]),
      Guest.find({ weddingId, isDeleted: false })
        .select('name email phone relation side rsvpStatus mealPreference tableNumber invitationSentAt')
        .sort({ name: 1 }),
    ]);

    res.status(200).json({
      success: true,
      data: { byRsvp, bySide, byMeal, guestList },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Platform analytics (Admin only)
 * @route GET /api/reports/platform-analytics
 */
const getPlatformAnalytics = async (req, res, next) => {
  try {
    const User = require('../models/User');
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    const [
      userGrowth, vendorGrowth, revenueByMonth,
      topVendors, bookingsByStatus, newRegistrations,
    ] = await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: startDate }, role: 'client' } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      ]),
      Vendor.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Payment.aggregate([
        { $match: { status: 'success', createdAt: { $gte: new Date(new Date().getFullYear(), 0, 1) } } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Vendor.find({ isApproved: true }).sort({ rating: -1, ratingCount: -1 }).limit(10).select('businessName category rating ratingCount totalEarnings'),
      Booking.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      User.countDocuments({ createdAt: { $gte: startDate } }),
    ]);

    const totalRevenue = revenueByMonth.reduce((s, m) => s + m.revenue, 0);

    res.status(200).json({
      success: true,
      data: {
        userGrowth,
        vendorGrowth,
        revenueByMonth,
        totalRevenue,
        topVendors,
        bookingsByStatus,
        newRegistrations,
      },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Vendor earnings report
 * @route GET /api/reports/vendor/earnings
 */
const getVendorEarningsReport = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });

    const { year = new Date().getFullYear() } = req.query;

    const [earningsByMonth, recentPayments, bookingStats] = await Promise.all([
      Payment.aggregate([
        { $match: { vendorId: vendor._id, status: 'success', createdAt: { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) } } },
        { $group: { _id: { month: { $month: '$createdAt' } }, revenue: { $sum: '$vendorAmount' }, count: { $sum: 1 } } },
        { $sort: { '_id.month': 1 } },
      ]),
      Payment.find({ vendorId: vendor._id, status: 'success' }).sort({ createdAt: -1 }).limit(10)
        .populate('bookingId', 'serviceType eventDate'),
      Booking.aggregate([
        { $match: { vendorId: vendor._id } },
        { $group: { _id: '$status', count: { $sum: 1 }, totalAmount: { $sum: '$totalAmount' } } },
      ]),
    ]);

    const totalEarnings = earningsByMonth.reduce((s, m) => s + m.revenue, 0);
    const totalBookings = bookingStats.reduce((s, b) => s + b.count, 0);

    res.status(200).json({
      success: true,
      data: {
        totalEarnings,
        totalBookings,
        earningsByMonth,
        recentPayments,
        bookingStats,
        pendingPayout: vendor.pendingPayout || 0,
      },
    });
  } catch (error) { next(error); }
};

module.exports = {
  getWeddingOverview,
  getExpenseReport,
  getGuestReport,
  getPlatformAnalytics,
  getVendorEarningsReport,
};
