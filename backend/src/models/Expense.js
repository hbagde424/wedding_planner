const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    weddingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wedding',
      required: true,
      index: true,
    },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    description: {
      type: String,
      required: [true, 'Expense description is required'],
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    category: {
      type: String,
      required: true,
      enum: [
        'venue_decor', 'catering', 'photography', 'attire_bride', 'attire_groom',
        'jewelry', 'makeup_hair', 'music_entertainment', 'invitations',
        'transportation', 'accommodation', 'favors', 'pre_wedding_shoot',
        'emergency_buffer', 'other',
      ],
    },
    isPaid: { type: Boolean, default: false },
    paidDate: { type: Date },
    paymentMethod: {
      type: String,
      enum: ['cash', 'credit_card', 'debit_card', 'upi', 'bank_transfer', 'cheque', 'other'],
    },
    receiptUrl: { type: String },
    receiptPublicId: { type: String },
    plannedAmount: { type: Number },
    notes: { type: String, maxlength: 500 },
    isPartialPayment: { type: Boolean, default: false },
    partialPayments: [
      {
        amount: Number,
        paidDate: Date,
        method: String,
        note: String,
      },
    ],
    tags: [String],
  },
  { timestamps: true }
);

expenseSchema.index({ weddingId: 1, category: 1 });
expenseSchema.index({ weddingId: 1, isPaid: 1 });

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;
