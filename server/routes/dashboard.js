const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const authMiddleware = require('../middleware/authMiddleware');
const { runAllScrapers } = require('../scrapers/scrapeManager');

// All dashboard routes require authentication
router.use(authMiddleware);

// GET /api/dashboard/events — filtered event list for dashboard
router.get('/events', async (req, res) => {
    try {
        const {
            city = 'Sydney',
            search,
            status,
            dateFrom,
            dateTo,
            page = 1,
            limit = 50
        } = req.query;

        const query = {};

        if (city) query.city = city;
        if (status && status !== 'all') query.status = status;

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { venue: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (dateFrom || dateTo) {
            query.dateTime = {};
            if (dateFrom) query.dateTime.$gte = dateFrom;
            if (dateTo) query.dateTime.$lte = dateTo;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [events, total] = await Promise.all([
            Event.find(query).sort({ lastScrapedAt: -1 }).skip(skip).limit(parseInt(limit)),
            Event.countDocuments(query)
        ]);

        // Get status counts
        const statusCounts = await Event.aggregate([
            { $match: { city: city || 'Sydney' } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        res.json({
            events,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            statusCounts: statusCounts.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {})
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/dashboard/events/:id/import — mark event as imported
router.put('/events/:id/import', async (req, res) => {
    try {
        const { importNotes } = req.body;
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            {
                status: 'imported',
                importedAt: new Date(),
                importedBy: req.user.email,
                importNotes: importNotes || ''
            },
            { new: true }
        );
        if (!event) return res.status(404).json({ error: 'Event not found' });
        res.json(event);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/dashboard/scrape — trigger manual scrape
router.post('/scrape', async (req, res) => {
    try {
        const stats = await runAllScrapers();
        res.json({ success: true, stats });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/dashboard/stats — dashboard stats
router.get('/stats', async (req, res) => {
    try {
        const total = await Event.countDocuments({ city: 'Sydney' });
        const statusCounts = await Event.aggregate([
            { $match: { city: 'Sydney' } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);
        res.json({
            total,
            statuses: statusCounts.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {})
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
