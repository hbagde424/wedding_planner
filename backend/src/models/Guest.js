const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema(
  {
    weddingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wedding',
      required: true,
      index: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Guest name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    address: { type: String },
    // Relationship
    relation: { type: String, trim: true }, // free text: "Uncle", "Best Friend", etc.
    relationship: {
      type: String,
      enum: ['family', 'friend', 'colleague', 'neighbour', 'other'],
      default: 'other',
    },
    side: {
      type: String,
      enum: ['bride', 'groom', 'both'],
      default: 'both',
    },
    // RSVP
    rsvpStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'declined', 'maybe'],
      default: 'pending',
    },
    rsvpUpdatedAt: { type: Date },
    rsvpNotes: { type: String },
    rsvpToken: { type: String, index: true }, // for public RSVP link
    invitationSentAt: { type: Date },
    invitationOpened: { type: Boolean, default: false },
    // Meal & dietary
    mealPreference: { type: String }, // "Veg", "Non-Veg", "Vegan", "Jain"
    dietaryRestrictions: [String],
    // Seating
    tableNumber: { type: Number, default: null },
    seatNumber: { type: String, default: null },
    // Plus ones
    plusOnes: { type: Number, default: 0, min: 0 },
    plusOneName: { type: String },
    plusOneRsvp: { type: String, enum: ['pending', 'confirmed', 'declined'], default: 'pending' },
    // Kids
    kidsCount: { type: Number, default: 0 },
    // Gifts
    gift: {
      type: { type: String, enum: ['cash', 'item', 'none'], default: 'none' },
      amount: Number,
      description: String,
      receivedAt: Date,
    },
    // Check-in
    checkInStatus: { type: Boolean, default: false },
    checkInAt: { type: Date },
    qrCode: { type: String },
    // Misc
    notes: { type: String, maxlength: 500 },
    tags: [String],
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

guestSchema.index({ weddingId: 1, rsvpStatus: 1 });
guestSchema.index({ weddingId: 1, tableNumber: 1 });
guestSchema.index({ rsvpToken: 1 });

const Guest = mongoose.model('Guest', guestSchema);
module.exports = Guest;
