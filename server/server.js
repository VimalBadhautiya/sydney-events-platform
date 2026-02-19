const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const cron = require('node-cron');
const passport = require('./config/passport');

const eventsRouter = require('./routes/events');
const authRouter = require('./routes/auth');
const dashboardRouter = require('./routes/dashboard');
const { runAllScrapers } = require('./scrapers/scrapeManager');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

// Routes
app.use('/api/events', eventsRouter);
app.use('/auth', authRouter);
app.use('/api/dashboard', dashboardRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});

// Serve React frontend in production
const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientBuildPath));
app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/auth')) return next();
    res.sendFile(path.join(clientBuildPath, 'index.html'));
});

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sydney-events')
    .then(() => {
        console.log('✅ Connected to MongoDB');

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });

        // Schedule scraping every 6 hours
        cron.schedule('0 */6 * * *', async () => {
            console.log('[CRON] Running scheduled scrape...');
            try {
                await runAllScrapers();
            } catch (err) {
                console.error('[CRON] Scrape failed:', err.message);
            }
        });

        // Run an initial scrape 10 seconds after server starts (non-blocking)
        setTimeout(async () => {
            console.log('[INIT] Running initial scrape...');
            try {
                await runAllScrapers();
            } catch (err) {
                console.error('[INIT] Initial scrape failed:', err.message);
            }
        }, 10000);
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err.message);
        console.log('💡 Make sure MongoDB is running. You can also set MONGODB_URI in .env');
        process.exit(1);
    });

module.exports = app;
