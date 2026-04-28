const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'user_created', 'user_updated', 'user_deleted', 'user_suspended', 'user_restored',
        'vendor_approved', 'vendor_rejected', 'vendor_featured',
        'booking_updated', 'booking_cancelled', 'refund_processed',
        'commission_updated', 'payout_triggered',
        'blog_created', 'blog_updated', 'blog_deleted',
        'settings_updated', 'broadcast_sent',
        'ticket_assigned', 'ticket_closed',
        'user_impersonated', 'password_reset',
      ],
    },
    targetType: {
      type: String,
      enum: ['User', 'Vendor', 'Booking', 'Payment', 'Blog', 'SupportTicket', 'Settings', 'Wedding'],
    },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    oldData: { type: Object },
    newData: { type: Object },
    description: { type: String },
    ipAddress: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

auditLogSchema.index({ adminId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ targetType: 1, targetId: 1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
