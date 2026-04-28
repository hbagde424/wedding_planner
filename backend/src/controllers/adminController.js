const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { buildPaginationMeta } = require('../middleware/pagination');
const emailService = require('../services/emailService');

const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = req.pagination;
    const { role, search, isVerified, isSuspended } = req.query;

    const query = { deletedAt: null };
    if (role) query.role = role;
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    if (isSuspended !== undefined) query.isSuspended = isSuspended === 'true';
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];

    const [users, total] = await Promise.all([
      User.find(query).sort(sort).skip(skip).limit(limit),
      User.countDocuments(query),
    ]);

    res.status(200).json({ success: true, data: { users, pagination: buildPaginationMeta(total, page, limit) } });
  } catch (error) { next(error); }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await AuditLog.create({
      adminId: req.user._id,
      action: 'user_updated',
      targetType: 'User',
      targetId: user._id,
      newData: { role },
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, data: { user } });
  } catch (error) { next(error); }
};

const suspendUser = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isSuspended: true, suspendReason: reason } },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await AuditLog.create({
      adminId: req.user._id,
      action: 'user_suspended',
      targetType: 'User',
      targetId: user._id,
      newData: { reason },
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, message: 'User suspended' });
  } catch (error) { next(error); }
};

const restoreUser = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { $set: { isSuspended: false, suspendReason: null } });
    res.status(200).json({ success: true, message: 'User restored' });
  } catch (error) { next(error); }
};

const getPendingVendors = async (req, res, next) => {
  try {
    const { page, limit, skip } = req.pagination;
    const query = { isApproved: false, isDeleted: false };
    const [vendors, total] = await Promise.all([
      Vendor.find(query).populate('userId', 'name email phone').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Vendor.countDocuments(query),
    ]);
    res.status(200).json({ success: true, data: { vendors, pagination: buildPaginationMeta(total, page, limit) } });
  } catch (error) { next(error); }
};

const approveVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      { $set: { isApproved: true, approvedAt: new Date(), approvedBy: req.user._id, rejectionReason: null } },
      { new: true }
    ).populate('userId', 'name email');

    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });

    await AuditLog.create({
      adminId: req.user._id,
      action: 'vendor_approved',
      targetType: 'Vendor',
      targetId: vendor._id,
      ipAddress: req.ip,
    });

    try {
      await emailService.sendEmail({
        to: vendor.userId.email,
        subject: '🎉 Your Vendor Profile Has Been Approved! | WedPerfect',
        html: `<p>Hi ${vendor.userId.name}, your vendor profile <strong>${vendor.businessName}</strong> has been approved. You can now receive bookings!</p>`,
      });
    } catch (e) {}

    res.status(200).json({ success: true, message: 'Vendor approved', data: { vendor } });
  } catch (error) { next(error); }
};

const rejectVendor = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      { $set: { isApproved: false, rejectionReason: reason } },
      { new: true }
    ).populate('userId', 'name email');

    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });

    try {
      await emailService.sendEmail({
        to: vendor.userId.email,
        subject: 'Vendor Application Update | WedPerfect',
        html: `<p>Hi ${vendor.userId.name}, your vendor application was not approved. Reason: ${reason}. Please update your profile and resubmit.</p>`,
      });
    } catch (e) {}

    res.status(200).json({ success: true, message: 'Vendor rejected' });
  } catch (error) { next(error); }
};

const updateCommission = async (req, res, next) => {
  try {
    const { vendorId, commission } = req.body;
    if (vendorId) {
      await Vendor.findByIdAndUpdate(vendorId, { commission });
    }
    res.status(200).json({ success: true, message: 'Commission updated' });
  } catch (error) { next(error); }
};

const sendBroadcast = async (req, res, next) => {
  try {
    const { title, message, role, type = 'broadcast' } = req.body;
    const query = role ? { role } : {};
    const users = await User.find(query).select('_id');
    const notifications = users.map((u) => ({ userId: u._id, title, message, type }));
    await Notification.insertMany(notifications);
    res.status(200).json({ success: true, message: `Notification sent to ${notifications.length} users` });
  } catch (error) { next(error); }
};

module.exports = { getAllUsers, updateUserRole, suspendUser, restoreUser, getPendingVendors, approveVendor, rejectVendor, updateCommission, sendBroadcast };
