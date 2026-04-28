const mongoose = require('mongoose');

const itineraryEventSchema = new mongoose.Schema({
  time: { type: String, required: true }, // "10:00 AM"
  title: { type: String, required: true },
  description: { type: String },
  location: { type: String },
  duration: { type: Number }, // minutes
  responsiblePerson: { type: String },
  category: {
    type: String,
    enum: ['ceremony', 'reception', 'pre-wedding', 'logistics', 'photography', 'other'],
    default: 'other',
  },
  notes: { type: String },
  isCompleted: { type: Boolean, default: false },
  color: { type: String, default: '#e11d48' },
});

const itineraryDaySchema = new mongoose.Schema({
  date: { type: Date, required: true },
  dayLabel: { type: String }, // e.g., "Haldi Ceremony", "Main Wedding Day"
  events: [itineraryEventSchema],
});

const itinerarySchema = new mongoose.Schema({
  weddingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wedding',
    required: true,
    unique: true,
    index: true,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  days: [itineraryDaySchema],
  vendorContacts: [{
    name: String,
    role: String, // "Photographer", "Caterer", etc.
    phone: String,
    email: String,
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  }],
  generalNotes: { type: String },
  isShared: { type: Boolean, default: false }, // share link with vendors
  shareToken: { type: String },
}, { timestamps: true });

const Itinerary = mongoose.model('Itinerary', itinerarySchema);
module.exports = Itinerary;
