const mongoose = require('mongoose');

const ticketMessageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  attachments: [{ url: String, filename: String }],
  isStaff: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const supportTicketSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ticketNumber: { type: String, unique: true },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      maxlength: 200,
    },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['payment', 'booking', 'vendor', 'account', 'bug', 'feature_request', 'other'],
      default: 'other',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'waiting_user', 'resolved', 'closed', 'escalated'],
      default: 'open',
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    messages: [ticketMessageSchema],
    attachments: [{ url: String, publicId: String, filename: String }],
    resolvedAt: { type: Date },
    closedAt: { type: Date },
    firstResponseAt: { type: Date },
    satisfactionRating: { type: Number, min: 1, max: 5 },
    tags: [String],
  },
  { timestamps: true }
);

// Auto-generate ticket number
supportTicketSchema.pre('save', async function (next) {
  if (this.isNew && !this.ticketNumber) {
    const count = await this.constructor.countDocuments();
    this.ticketNumber = `WP${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

supportTicketSchema.index({ userId: 1, status: 1 });
supportTicketSchema.index({ ticketNumber: 1 });
supportTicketSchema.index({ status: 1, priority: 1 });

const SupportTicket = mongoose.model('SupportTicket', supportTicketSchema);

module.exports = SupportTicket;
