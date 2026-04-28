const SupportTicket = require('../models/SupportTicket');
const Notification = require('../models/Notification');
const emailService = require('../services/emailService');
const { buildPaginationMeta } = require('../middleware/pagination');

/**
 * @desc  Create support ticket
 * @route POST /api/support/tickets
 */
const createTicket = async (req, res, next) => {
  try {
    const { subject, description, category, priority } = req.body;

    const ticket = await SupportTicket.create({
      userId: req.user._id,
      subject,
      description,
      category: category || 'general',
      priority: priority || 'medium',
      status: 'open',
      messages: [{
        senderId: req.user._id,
        content: description,
        isStaff: false,
      }],
    });

    // Notify admins (emit socket event, here we use DB notification)
    const User = require('../models/User');
    const admins = await User.find({ role: 'admin' }).select('_id');
    const adminNotifs = admins.map((a) => ({
      userId: a._id,
      title: 'New Support Ticket',
      message: `${req.user.name} opened ticket: ${subject}`,
      type: 'support_ticket',
      actionUrl: `/admin/support/${ticket._id}`,
    }));
    if (adminNotifs.length) await Notification.insertMany(adminNotifs);

    res.status(201).json({
      success: true,
      message: 'Support ticket created. We\'ll respond within 24 hours.',
      data: { ticket },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Get tickets (user's own or all for admin)
 * @route GET /api/support/tickets
 */
const getTickets = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { status, priority, category, search } = req.query;

    const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { subject: { $regex: search, $options: 'i' } },
        { ticketNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const [tickets, total] = await Promise.all([
      SupportTicket.find(query)
        .populate('userId', 'name email profileImage role')
        .populate('assignedTo', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      SupportTicket.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: { tickets, pagination: buildPaginationMeta(total, page, limit) },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Get single ticket with messages
 * @route GET /api/support/tickets/:id
 */
const getTicketById = async (req, res, next) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id)
      .populate('userId', 'name email profileImage')
      .populate('assignedTo', 'name email')
      .populate('messages.senderId', 'name profileImage role');

    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    // Check access
    if (req.user.role !== 'admin' && ticket.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({ success: true, data: { ticket } });
  } catch (error) { next(error); }
};

/**
 * @desc  Reply to ticket
 * @route POST /api/support/tickets/:id/reply
 */
const replyToTicket = async (req, res, next) => {
  try {
    const { content } = req.body;
    const isStaff = req.user.role === 'admin';

    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    // Check access
    if (!isStaff && ticket.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const message = { senderId: req.user._id, content, isStaff };
    ticket.messages.push(message);
    if (isStaff && ticket.status === 'open') {
      ticket.status = 'in_progress';
    }
    await ticket.save();

    // Notify the other party
    const notifyUserId = isStaff ? ticket.userId : null;
    if (notifyUserId) {
      await Notification.create({
        userId: notifyUserId,
        title: 'Support Reply Received',
        message: `Your ticket "${ticket.subject}" has a new reply from our support team.`,
        type: 'support_reply',
        actionUrl: `/client/support/${ticket._id}`,
      });
    }

    // Send email notification
    if (isStaff) {
      const User = require('../models/User');
      const user = await User.findById(ticket.userId).select('email name');
      if (user) {
        await emailService.sendEmail({
          to: user.email,
          subject: `Re: [#${ticket.ticketNumber}] ${ticket.subject}`,
          html: `<p>Hi ${user.name},</p><p>Our support team has replied to your ticket:</p><blockquote style="border-left: 3px solid #e11d48; padding-left: 12px; color: #555;">${content}</blockquote><p><a href="${process.env.FRONTEND_URL}/client/support/${ticket._id}">View Ticket</a></p>`,
        });
      }
    }

    await ticket.populate('messages.senderId', 'name profileImage role');

    res.status(200).json({
      success: true,
      message: 'Reply sent',
      data: { ticket },
    });
  } catch (error) { next(error); }
};

/**
 * @desc  Update ticket status (admin can set any, user can only close)
 * @route PUT /api/support/tickets/:id/status
 */
const updateTicketStatus = async (req, res, next) => {
  try {
    const { status, assignedTo } = req.body;

    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    if (req.user.role !== 'admin' && ticket.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Users can only close their own tickets
    const allowedStatuses = req.user.role === 'admin'
      ? ['open', 'in_progress', 'waiting_user', 'resolved', 'closed']
      : ['closed'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status transition' });
    }

    const updates = { status };
    if (status === 'resolved' || status === 'closed') updates.closedAt = new Date();
    if (assignedTo) updates.assignedTo = assignedTo;

    const updated = await SupportTicket.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });

    res.status(200).json({ success: true, data: { ticket: updated } });
  } catch (error) { next(error); }
};

/**
 * @desc  Get support ticket statistics (Admin)
 * @route GET /api/support/stats
 */
const getTicketStats = async (req, res, next) => {
  try {
    const [byStatus, byPriority, byCategory, recentTickets] = await Promise.all([
      SupportTicket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      SupportTicket.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      SupportTicket.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      SupportTicket.find().sort({ createdAt: -1 }).limit(5).populate('userId', 'name email'),
    ]);

    res.status(200).json({
      success: true,
      data: {
        byStatus,
        byPriority,
        byCategory,
        recentTickets,
        total: await SupportTicket.countDocuments(),
        openCount: await SupportTicket.countDocuments({ status: 'open' }),
      },
    });
  } catch (error) { next(error); }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  replyToTicket,
  updateTicketStatus,
  getTicketStats,
};
