const axios = require('axios');
const cheerio = require('cheerio');

const SYDNEY_EVENTS_URL = 'https://www.eventbrite.com.au/d/australia--sydney/events/';

async function scrapeEventbrite() {
    const events = [];
    try {
        const { data } = await axios.get(SYDNEY_EVENTS_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5'
            },
            timeout: 15000
        });

        const $ = cheerio.load(data);

        // Eventbrite uses various card structures - try multiple selectors
        const selectors = [
            '[data-testid="event-card"]',
            '.discover-search-desktop-card',
            '.eds-event-card-content',
            '.search-event-card-wrapper',
            'article[data-testid]',
            '.event-card'
        ];

        let cardSelector = null;
        for (const sel of selectors) {
            if ($(sel).length > 0) {
                cardSelector = sel;
                break;
            }
        }

        if (cardSelector) {
            $(cardSelector).each((i, el) => {
                const $card = $(el);
                const title = $card.find('h2, h3, [data-testid="event-card-title"]').first().text().trim();
                const link = $card.find('a').first().attr('href') || '';
                const dateText = $card.find('[data-testid="event-card-date"], time, .eds-text-bs--fixed').first().text().trim();
                const venue = $card.find('[data-testid="event-card-venue"], .card-text--truncated__one').first().text().trim();
                const image = $card.find('img').first().attr('src') || $card.find('img').first().attr('data-src') || '';
                const description = $card.find('p, .eds-text-bs').first().text().trim();

                if (title && link) {
                    events.push({
                        title,
                        dateTime: dateText || 'Check event page',
                        venue: venue || 'Sydney, NSW',
                        address: 'Sydney, NSW, Australia',
                        city: 'Sydney',
                        description: description || `Join us for ${title} in Sydney!`,
                        category: 'Events',
                        imageUrl: image,
                        sourceName: 'Eventbrite',
                        sourceUrl: link.startsWith('http') ? link : `https://www.eventbrite.com.au${link}`
                    });
                }
            });
        }

        // Also try parsing JSON-LD structured data
        $('script[type="application/ld+json"]').each((i, el) => {
            try {
                const jsonData = JSON.parse($(el).html());
                const items = Array.isArray(jsonData) ? jsonData : [jsonData];
                items.forEach(item => {
                    if (item['@type'] === 'Event' && item.name) {
                        const exists = events.some(e => e.title === item.name);
                        if (!exists) {
                            events.push({
                                title: item.name,
                                dateTime: item.startDate || 'Check event page',
                                endDateTime: item.endDate || '',
                                venue: item.location?.name || 'Sydney, NSW',
                                address: item.location?.address?.streetAddress || 'Sydney, NSW, Australia',
                                city: 'Sydney',
                                description: item.description?.substring(0, 300) || `Join us for ${item.name} in Sydney!`,
                                category: 'Events',
                                imageUrl: item.image || '',
                                sourceName: 'Eventbrite',
                                sourceUrl: item.url || SYDNEY_EVENTS_URL
                            });
                        }
                    }
                });
            } catch (e) { /* skip invalid JSON-LD */ }
        });

        console.log(`[Eventbrite] Scraped ${events.length} events`);
    } catch (err) {
        console.error('[Eventbrite] Scrape error:', err.message);
    }
    return events;
}

module.exports = { scrapeEventbrite };
