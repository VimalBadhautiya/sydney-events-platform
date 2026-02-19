const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const EmailSubscription = require('../models/EmailSubscription');

// GET /api/events — public event listing
router.get('/', async (req, res) => {
    try {
        const { city = 'Sydney', search, category, page = 1, limit = 20 } = req.query;
        const query = { city, status: { $ne: 'inactive' } };

        if (search) {
            query.$text = { $search: search };
        }
        if (category && category !== 'All') {
            query.category = category;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [events, total] = await Promise.all([
            Event.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Event.countDocuments(query)
        ]);

        res.json({
            events,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit))
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/events/:id — single event
router.get('/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ error: 'Event not found' });
        res.json(event);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/events/:id/subscribe — email + consent
router.post('/:id/subscribe', async (req, res) => {
    try {
        const { email, consent } = req.body;
        if (!email) return res.status(400).json({ error: 'Email is required' });

        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ error: 'Event not found' });

        await EmailSubscription.create({
            email,
            consent: !!consent,
            eventId: event._id
        });

        res.json({ success: true, redirectUrl: event.sourceUrl });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
