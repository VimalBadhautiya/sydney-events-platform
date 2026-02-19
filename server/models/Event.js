const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dateTime: { type: String, default: '' },
  endDateTime: { type: String, default: '' },
  venue: { type: String, default: 'TBA' },
  address: { type: String, default: '' },
  city: { type: String, default: 'Sydney', index: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'General' },
  tags: [String],
  imageUrl: { type: String, default: '' },
  sourceName: { type: String, required: true },
  sourceUrl: { type: String, required: true, unique: true },
  lastScrapedAt: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['new', 'updated', 'inactive', 'imported'],
    default: 'new',
    index: true
  },
  importedAt: { type: Date, default: null },
  importedBy: { type: String, default: null },
  importNotes: { type: String, default: '' },
  contentHash: { type: String, default: '' }
}, { timestamps: true });

eventSchema.index({ title: 'text', venue: 'text', description: 'text' });

module.exports = mongoose.model('Event', eventSchema);
