const mongoose = require('mongoose');

const emailSubscriptionSchema = new mongoose.Schema({
    email: { type: String, required: true },
    consent: { type: Boolean, required: true, default: false },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    createdAt: { type: Date, default: Date.now }
});

emailSubscriptionSchema.index({ email: 1, eventId: 1 });

module.exports = mongoose.model('EmailSubscription', emailSubscriptionSchema);
