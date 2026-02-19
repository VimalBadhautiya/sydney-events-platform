const mongoose = require('mongoose');
const Event = require('./models/Event');
require('dotenv').config();

const seedEvents = [
    {
        title: 'Sydney Harbour Sunset Jazz Festival',
        dateTime: '2026-03-15T17:00:00+11:00',
        endDateTime: '2026-03-15T22:00:00+11:00',
        venue: 'Sydney Opera House Forecourt',
        address: 'Bennelong Point, Sydney NSW 2000',
        city: 'Sydney',
        description: 'Experience a magical evening of world-class jazz performances against the stunning backdrop of Sydney Harbour. Featuring local and international jazz artists, gourmet food stalls, and premium wines.',
        category: 'Music',
        tags: ['jazz', 'music', 'harbour', 'sunset', 'live performance'],
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600',
        sourceName: 'Eventbrite',
        sourceUrl: 'https://www.eventbrite.com.au/e/sydney-harbour-jazz-fest-2026',
        status: 'new',
        contentHash: 'seed-jazz-1'
    },
    {
        title: 'Bondi Beach Yoga & Wellness Retreat',
        dateTime: '2026-03-08T06:00:00+11:00',
        endDateTime: '2026-03-08T12:00:00+11:00',
        venue: 'Bondi Beach Pavilion',
        address: 'Queen Elizabeth Dr, Bondi Beach NSW 2026',
        city: 'Sydney',
        description: 'Start your weekend with sunrise yoga on the shores of Bondi Beach. Includes guided meditation, healthy breakfast, wellness workshops, and a sound healing session overlooking the Pacific Ocean.',
        category: 'Health & Wellness',
        tags: ['yoga', 'wellness', 'beach', 'meditation', 'health'],
        imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600',
        sourceName: 'Humanitix',
        sourceUrl: 'https://humanitix.com/au/bondi-yoga-retreat-2026',
        status: 'new',
        contentHash: 'seed-yoga-1'
    },
    {
        title: 'Sydney Contemporary Art Exhibition 2026',
        dateTime: '2026-03-20T10:00:00+11:00',
        endDateTime: '2026-03-28T18:00:00+11:00',
        venue: 'Art Gallery of New South Wales',
        address: 'Art Gallery Rd, Sydney NSW 2000',
        city: 'Sydney',
        description: 'Australia\'s premier contemporary art fair showcasing works from over 80 galleries. Features emerging and established artists from across Asia-Pacific with interactive installations and artist talks.',
        category: 'Arts',
        tags: ['art', 'exhibition', 'contemporary', 'gallery', 'culture'],
        imageUrl: 'https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?w=600',
        sourceName: 'AllEvents',
        sourceUrl: 'https://allevents.in/sydney/contemporary-art-exhibition-2026',
        status: 'new',
        contentHash: 'seed-art-1'
    },
    {
        title: 'Vivid Sydney Light Walk 2026',
        dateTime: '2026-05-23T18:00:00+11:00',
        endDateTime: '2026-06-14T23:00:00+11:00',
        venue: 'Circular Quay to Darling Harbour',
        address: 'Circular Quay, Sydney NSW 2000',
        city: 'Sydney',
        description: 'Immerse yourself in the world\'s largest festival of light, music and ideas. Walk through spectacular light installations that transform Sydney\'s iconic landmarks into vibrant works of art.',
        category: 'Festival',
        tags: ['vivid', 'lights', 'festival', 'art', 'night', 'harbour'],
        imageUrl: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600',
        sourceName: 'Eventbrite',
        sourceUrl: 'https://www.eventbrite.com.au/e/vivid-sydney-2026',
        status: 'new',
        contentHash: 'seed-vivid-1'
    },
    {
        title: 'Sydney Craft Beer & Cider Festival',
        dateTime: '2026-04-05T12:00:00+11:00',
        endDateTime: '2026-04-05T21:00:00+11:00',
        venue: 'The Rocks',
        address: 'The Rocks, Sydney NSW 2000',
        city: 'Sydney',
        description: 'Sample over 300 craft beers and ciders from 60+ Australian breweries in the historic Rocks district. Live music, street food, and masterclasses from award winning brewers included.',
        category: 'Food & Drink',
        tags: ['beer', 'craft', 'festival', 'food', 'drinks'],
        imageUrl: 'https://images.unsplash.com/photo-1436076863939-06870fe779c2?w=600',
        sourceName: 'Humanitix',
        sourceUrl: 'https://humanitix.com/au/sydney-craft-beer-fest-2026',
        status: 'new',
        contentHash: 'seed-beer-1'
    },
    {
        title: 'Startup Pitch Night Sydney',
        dateTime: '2026-03-12T18:30:00+11:00',
        endDateTime: '2026-03-12T21:30:00+11:00',
        venue: 'Fishburners Co-working',
        address: '11 York St, Sydney NSW 2000',
        city: 'Sydney',
        description: 'Watch 10 of Sydney\'s most promising startups pitch to a panel of investors and industry experts. Network with founders, VCs, and tech leaders. Drinks and canapés included.',
        category: 'Business',
        tags: ['startup', 'tech', 'networking', 'pitch', 'innovation'],
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600',
        sourceName: 'AllEvents',
        sourceUrl: 'https://allevents.in/sydney/startup-pitch-night-march-2026',
        status: 'new',
        contentHash: 'seed-startup-1'
    },
    {
        title: 'Sydney Marathon 2026',
        dateTime: '2026-09-20T06:00:00+10:00',
        endDateTime: '2026-09-20T14:00:00+10:00',
        venue: 'Sydney Harbour Bridge',
        address: 'Milsons Point, Sydney NSW 2060',
        city: 'Sydney',
        description: 'Run across the iconic Sydney Harbour Bridge in this world-class marathon. Choose from full marathon, half marathon, 10K, and family fun run distances through Sydney\'s most scenic routes.',
        category: 'Sports',
        tags: ['marathon', 'running', 'sports', 'fitness', 'harbour bridge'],
        imageUrl: 'https://images.unsplash.com/photo-1513593771513-7b58b6c4af38?w=600',
        sourceName: 'Eventbrite',
        sourceUrl: 'https://www.eventbrite.com.au/e/sydney-marathon-2026',
        status: 'new',
        contentHash: 'seed-marathon-1'
    },
    {
        title: 'Night Noodle Markets Sydney',
        dateTime: '2026-10-08T17:00:00+11:00',
        endDateTime: '2026-10-25T22:00:00+11:00',
        venue: 'Hyde Park',
        address: 'Elizabeth St, Sydney NSW 2000',
        city: 'Sydney',
        description: 'Sydney\'s favourite outdoor food festival returns to Hyde Park! Over 30 food stalls serving Asian-inspired street food, live entertainment, and a vibrant atmosphere under the stars.',
        category: 'Food & Drink',
        tags: ['food', 'noodles', 'markets', 'asian', 'street food', 'night'],
        imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600',
        sourceName: 'Humanitix',
        sourceUrl: 'https://humanitix.com/au/night-noodle-markets-sydney-2026',
        status: 'new',
        contentHash: 'seed-noodle-1'
    },
    {
        title: 'Electronic Music Warehouse Party',
        dateTime: '2026-03-28T21:00:00+11:00',
        endDateTime: '2026-03-29T04:00:00+11:00',
        venue: 'Carriageworks',
        address: '245 Wilson St, Eveleigh NSW 2015',
        city: 'Sydney',
        description: 'An immersive electronic music experience in the industrial beauty of Carriageworks. Featuring international DJs, stunning light installations, and 3 stages of bass, techno, and house music.',
        category: 'Music',
        tags: ['electronic', 'music', 'party', 'DJ', 'nightlife', 'dance'],
        imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600',
        sourceName: 'AllEvents',
        sourceUrl: 'https://allevents.in/sydney/warehouse-party-march-2026',
        status: 'updated',
        contentHash: 'seed-edm-1'
    },
    {
        title: 'Sydney Comedy Gala Night',
        dateTime: '2026-04-18T19:30:00+10:00',
        endDateTime: '2026-04-18T23:00:00+10:00',
        venue: 'Enmore Theatre',
        address: '118-132 Enmore Rd, Newtown NSW 2042',
        city: 'Sydney',
        description: 'A hilarious night featuring Australia\'s top comedians and special international guests. Three hours of non-stop laughs with a lineup including stand-up, improv, and sketch comedy.',
        category: 'Comedy',
        tags: ['comedy', 'standup', 'entertainment', 'laughs', 'live'],
        imageUrl: 'https://images.unsplash.com/photo-1527224538127-2104bb71c51b?w=600',
        sourceName: 'Eventbrite',
        sourceUrl: 'https://www.eventbrite.com.au/e/sydney-comedy-gala-2026',
        status: 'new',
        contentHash: 'seed-comedy-1'
    },
    {
        title: 'Taronga Zoo Twilight Concert Series',
        dateTime: '2026-02-27T17:30:00+11:00',
        endDateTime: '2026-02-27T21:00:00+11:00',
        venue: 'Taronga Zoo',
        address: 'Bradleys Head Rd, Mosman NSW 2088',
        city: 'Sydney',
        description: 'Enjoy live music with the most spectacular views in Sydney. Pack a picnic and settle in on the lawns of Taronga Zoo for an unforgettable sunset concert overlooking the harbour.',
        category: 'Music',
        tags: ['concert', 'zoo', 'twilight', 'harbour', 'outdoor'],
        imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600',
        sourceName: 'Humanitix',
        sourceUrl: 'https://humanitix.com/au/taronga-twilight-feb-2026',
        status: 'new',
        contentHash: 'seed-taronga-1'
    },
    {
        title: 'Sydney Tech Conference 2026',
        dateTime: '2026-06-10T09:00:00+10:00',
        endDateTime: '2026-06-11T17:00:00+10:00',
        venue: 'ICC Sydney',
        address: '14 Darling Dr, Sydney NSW 2000',
        city: 'Sydney',
        description: 'Two days of cutting-edge tech talks, workshops, and networking. Featuring keynotes on AI, Web3, cloud computing, and cybersecurity from industry leaders at Google, AWS, and Microsoft.',
        category: 'Technology',
        tags: ['tech', 'conference', 'AI', 'cloud', 'networking', 'innovation'],
        imageUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600',
        sourceName: 'AllEvents',
        sourceUrl: 'https://allevents.in/sydney/tech-conference-2026',
        status: 'new',
        contentHash: 'seed-tech-1'
    }
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sydney-events');
        console.log('Connected to MongoDB');

        const count = await Event.countDocuments();
        if (count > 0) {
            console.log(`Database already has ${count} events. Skipping seed.`);
            console.log('To re-seed, drop the events collection first.');
        } else {
            await Event.insertMany(seedEvents);
            console.log(`Seeded ${seedEvents.length} events successfully!`);
        }

        await mongoose.disconnect();
        console.log('Done.');
        process.exit(0);
    } catch (err) {
        console.error('Seed error:', err.message);
        process.exit(1);
    }
}

seed();
