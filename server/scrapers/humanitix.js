const axios = require('axios');
const cheerio = require('cheerio');

const HUMANITIX_URL = 'https://humanitix.com/au/events/sydney';
const ALLEVENTS_URL = 'https://allevents.in/sydney/all';

async function scrapeHumanitix() {
    const events = [];
    try {
        const { data } = await axios.get(HUMANITIX_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
            },
            timeout: 15000
        });

        const $ = cheerio.load(data);

        // Try JSON-LD first
        $('script[type="application/ld+json"]').each((i, el) => {
            try {
                const jsonData = JSON.parse($(el).html());
                const items = Array.isArray(jsonData) ? jsonData : [jsonData];
                items.forEach(item => {
                    if (item['@type'] === 'Event' && item.name) {
                        events.push({
                            title: item.name,
                            dateTime: item.startDate || 'Check event page',
                            endDateTime: item.endDate || '',
                            venue: item.location?.name || 'Sydney, NSW',
                            address: item.location?.address?.streetAddress || 'Sydney, NSW, Australia',
                            city: 'Sydney',
                            description: (item.description || '').substring(0, 300) || `${item.name} in Sydney`,
                            category: 'Events',
                            imageUrl: item.image || '',
                            sourceName: 'Humanitix',
                            sourceUrl: item.url || HUMANITIX_URL
                        });
                    }
                });
            } catch (e) { /* skip */ }
        });

        // Try card selectors
        const cardSelectors = ['.event-card', '[data-testid="event-card"]', '.sc-card', 'article'];
        let cardSel = null;
        for (const sel of cardSelectors) {
            if ($(sel).length > 0) { cardSel = sel; break; }
        }

        if (cardSel) {
            $(cardSel).each((i, el) => {
                const $c = $(el);
                const title = $c.find('h2, h3, h4, .event-title').first().text().trim();
                const link = $c.find('a').first().attr('href') || '';
                const dateText = $c.find('time, .event-date, .date').first().text().trim();
                const venue = $c.find('.venue, .location, .event-location').first().text().trim();
                const image = $c.find('img').first().attr('src') || '';

                if (title && !events.some(e => e.title === title)) {
                    events.push({
                        title,
                        dateTime: dateText || 'Check event page',
                        venue: venue || 'Sydney, NSW',
                        address: 'Sydney, NSW, Australia',
                        city: 'Sydney',
                        description: `Join us for ${title} in Sydney!`,
                        category: 'Events',
                        imageUrl: image,
                        sourceName: 'Humanitix',
                        sourceUrl: link.startsWith('http') ? link : `https://humanitix.com${link}`
                    });
                }
            });
        }

        console.log(`[Humanitix] Scraped ${events.length} events`);
    } catch (err) {
        console.error('[Humanitix] Scrape error:', err.message);
    }
    return events;
}

async function scrapeAllEvents() {
    const events = [];
    try {
        const { data } = await axios.get(ALLEVENTS_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            timeout: 15000
        });

        const $ = cheerio.load(data);

        // Try JSON-LD
        $('script[type="application/ld+json"]').each((i, el) => {
            try {
                const jsonData = JSON.parse($(el).html());
                const items = Array.isArray(jsonData) ? jsonData : jsonData.itemListElement || [jsonData];
                items.forEach(item => {
                    const evt = item.item || item;
                    if ((evt['@type'] === 'Event' || evt['@type'] === 'SocialEvent') && evt.name) {
                        events.push({
                            title: evt.name,
                            dateTime: evt.startDate || 'Check event page',
                            endDateTime: evt.endDate || '',
                            venue: evt.location?.name || 'Sydney, NSW',
                            address: evt.location?.address?.streetAddress || evt.location?.address || 'Sydney, Australia',
                            city: 'Sydney',
                            description: (evt.description || '').substring(0, 300) || `${evt.name} in Sydney`,
                            category: 'Events',
                            imageUrl: evt.image || '',
                            sourceName: 'AllEvents',
                            sourceUrl: evt.url || ALLEVENTS_URL
                        });
                    }
                });
            } catch (e) { /* skip */ }
        });

        // Try event card selectors
        $('.event-card, .item, [itemtype*="Event"]').each((i, el) => {
            const $c = $(el);
            const title = $c.find('h3, h2, .title, [itemprop="name"]').first().text().trim();
            const link = $c.find('a').first().attr('href') || '';
            const dateText = $c.find('.date, time, [itemprop="startDate"]').first().text().trim();
            const venue = $c.find('.venue, .location, [itemprop="location"]').first().text().trim();
            const image = $c.find('img').first().attr('src') || '';

            if (title && !events.some(e => e.title === title)) {
                events.push({
                    title,
                    dateTime: dateText || 'Check event page',
                    venue: venue || 'Sydney, NSW',
                    address: 'Sydney, NSW, Australia',
                    city: 'Sydney',
                    description: `${title} — an exciting event in Sydney!`,
                    category: 'Events',
                    imageUrl: image,
                    sourceName: 'AllEvents',
                    sourceUrl: link.startsWith('http') ? link : `https://allevents.in${link}`
                });
            }
        });

        console.log(`[AllEvents] Scraped ${events.length} events`);
    } catch (err) {
        console.error('[AllEvents] Scrape error:', err.message);
    }
    return events;
}

module.exports = { scrapeHumanitix, scrapeAllEvents };
