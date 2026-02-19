const crypto = require('crypto');
const Event = require('../models/Event');
const { scrapeEventbrite } = require('./eventbrite');
const { scrapeHumanitix, scrapeAllEvents } = require('./humanitix');

function generateHash(event) {
    const str = `${event.title}|${event.dateTime}|${event.venue}|${event.description}`;
    return crypto.createHash('md5').update(str).digest('hex');
}

async function runAllScrapers() {
    console.log('\n========================================');
    console.log(`[ScrapeManager] Starting scrape at ${new Date().toISOString()}`);
    console.log('========================================\n');

    const allScrapedEvents = [];

    try {
        const [eventbriteEvents, humanitixEvents, allEventsEvents] = await Promise.allSettled([
            scrapeEventbrite(),
            scrapeHumanitix(),
            scrapeAllEvents()
        ]);

        if (eventbriteEvents.status === 'fulfilled') allScrapedEvents.push(...eventbriteEvents.value);
        if (humanitixEvents.status === 'fulfilled') allScrapedEvents.push(...humanitixEvents.value);
        if (allEventsEvents.status === 'fulfilled') allScrapedEvents.push(...allEventsEvents.value);

        console.log(`[ScrapeManager] Total scraped: ${allScrapedEvents.length} events`);
    } catch (err) {
        console.error('[ScrapeManager] Error running scrapers:', err.message);
    }

    if (allScrapedEvents.length === 0) {
        console.log('[ScrapeManager] No events scraped from live sources. Seed data will be used.');
        return { new: 0, updated: 0, inactive: 0, total: 0 };
    }

    // Track scraped URLs to detect inactive
    const scrapedUrls = new Set();
    let newCount = 0, updatedCount = 0;

    for (const evt of allScrapedEvents) {
        try {
            scrapedUrls.add(evt.sourceUrl);
            const hash = generateHash(evt);
            const existing = await Event.findOne({ sourceUrl: evt.sourceUrl });

            if (!existing) {
                // New event
                await Event.create({
                    ...evt,
                    status: 'new',
                    contentHash: hash,
                    lastScrapedAt: new Date()
                });
                newCount++;
            } else if (existing.contentHash !== hash) {
                // Updated event
                existing.title = evt.title;
                existing.dateTime = evt.dateTime;
                existing.venue = evt.venue;
                existing.address = evt.address;
                existing.description = evt.description;
                existing.imageUrl = evt.imageUrl || existing.imageUrl;
                existing.contentHash = hash;
                existing.lastScrapedAt = new Date();
                if (existing.status !== 'imported') {
                    existing.status = 'updated';
                }
                await existing.save();
                updatedCount++;
            } else {
                // No change, just update scrape time
                existing.lastScrapedAt = new Date();
                await existing.save();
            }
        } catch (err) {
            if (err.code !== 11000) { // ignore duplicate key
                console.error(`[ScrapeManager] Error processing event "${evt.title}":`, err.message);
            }
        }
    }

    // Mark events as inactive if they weren't scraped this run
    // (only for non-imported events that were previously scraped from same sources)
    const sourceNames = [...new Set(allScrapedEvents.map(e => e.sourceName))];
    const inactiveResult = await Event.updateMany(
        {
            sourceName: { $in: sourceNames },
            sourceUrl: { $nin: [...scrapedUrls] },
            status: { $nin: ['inactive', 'imported'] }
        },
        { status: 'inactive', lastScrapedAt: new Date() }
    );

    const stats = {
        new: newCount,
        updated: updatedCount,
        inactive: inactiveResult.modifiedCount || 0,
        total: allScrapedEvents.length
    };

    console.log(`[ScrapeManager] Results: ${stats.new} new, ${stats.updated} updated, ${stats.inactive} inactive`);
    return stats;
}

module.exports = { runAllScrapers };
