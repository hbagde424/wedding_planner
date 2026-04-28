const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, maxlength: 100 },
    message: { type: String, required: true, maxlength: 500 },
    type: {
      type: String,
      enum: [
        'booking_request', 'booking_accepted', 'booking_rejected', 'booking_cancelled',
        'payment_received', 'payment_failed', 'refund_initiated', 'refund_completed',
        'new_message', 'review_received', 'review_reply',
        'task_reminder', 'task_overdue', 'wedding_countdown',
        'vendor_approved', 'vendor_rejected',
        'system', 'broadcast',
      ],
      required: true,
    },
    channel: {
      type: String,
      enum: ['in_app', 'email', 'sms', 'push'],
      default: 'in_app',
    },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
    actionUrl: { type: String },
    metadata: { type: Object },
    // For scheduled notifications
    scheduledFor: { type: Date },
    isSent: { type: Boolean, default: false },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ scheduledFor: 1, isSent: 1 });

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
