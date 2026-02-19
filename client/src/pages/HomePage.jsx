import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

const API_URL = import.meta.env.VITE_API_URL || '';

const CATEGORIES = ['All', 'Music', 'Food & Drink', 'Arts', 'Sports', 'Business', 'Technology', 'Health & Wellness', 'Comedy', 'Festival'];

export default function HomePage() {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        fetchEvents();
    }, [search, category, page]);

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const params = { page, limit: 12 };
            if (search) params.search = search;
            if (category !== 'All') params.category = category;
            const { data } = await axios.get(`${API_URL}/api/events`, { params });
            setEvents(data.events);
            setTotalPages(data.pages);
        } catch (err) {
            console.error('Failed to fetch events:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="home">
            {/* Navigation */}
            <nav className="navbar">
                <div className="container navbar__inner">
                    <Link to="/" className="navbar__brand">
                        <span className="navbar__logo">⚡</span>
                        <span className="gradient-text navbar__title">Sydney Events</span>
                    </Link>
                    <div className="navbar__actions">
                        {user ? (
                            <Link to="/dashboard" className="btn btn-secondary btn-sm">
                                Dashboard
                            </Link>
                        ) : (
                            <Link to="/login" className="btn btn-ghost btn-sm">
                                Admin Login
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <header className="hero">
                <div className="hero__bg-orbs">
                    <div className="orb orb--1"></div>
                    <div className="orb orb--2"></div>
                    <div className="orb orb--3"></div>
                </div>
                <div className="container hero__content">
                    <h1 className="hero__title">
                        Discover <span className="gradient-text">Amazing Events</span>
                        <br />in Sydney
                    </h1>
                    <p className="hero__subtitle">
                        Your curated guide to the best happenings across Sydney — concerts, festivals, meetups, and more.
                    </p>
                    <div className="hero__search">
                        <span className="hero__search-icon">🔍</span>
                        <input
                            type="text"
                            className="hero__search-input"
                            placeholder="Search events, venues, or keywords..."
                            value={search}
                            onChange={e => { setSearch(e.target.value); setPage(1); }}
                        />
                    </div>
                </div>
            </header>

            {/* Categories */}
            <section className="categories">
                <div className="container">
                    <div className="categories__scroll">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                className={`categories__pill ${category === cat ? 'active' : ''}`}
                                onClick={() => { setCategory(cat); setPage(1); }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Events Grid */}
            <main className="events-section">
                <div className="container">
                    {loading ? (
                        <div className="events-grid">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="skeleton-card">
                                    <div className="skeleton" style={{ height: '200px' }}></div>
                                    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        <div className="skeleton" style={{ height: '22px', width: '80%' }}></div>
                                        <div className="skeleton" style={{ height: '16px', width: '60%' }}></div>
                                        <div className="skeleton" style={{ height: '16px', width: '70%' }}></div>
                                        <div className="skeleton" style={{ height: '60px' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : events.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state__icon">🔍</div>
                            <h3>No events found</h3>
                            <p>Try adjusting your search or filter criteria</p>
                        </div>
                    ) : (
                        <>
                            <div className="events-grid">
                                {events.map((event, i) => (
                                    <EventCard key={event._id} event={event} index={i} />
                                ))}
                            </div>
                            {totalPages > 1 && (
                                <div className="pagination">
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        disabled={page === 1}
                                        onClick={() => setPage(p => p - 1)}
                                    >
                                        ← Previous
                                    </button>
                                    <span className="pagination__info">
                                        Page {page} of {totalPages}
                                    </span>
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        disabled={page === totalPages}
                                        onClick={() => setPage(p => p + 1)}
                                    >
                                        Next →
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="footer">
                <div className="container footer__inner">
                    <p>© 2026 Sydney Events · Powered by live event data</p>
                    <p className="footer__sources">Sources: Eventbrite · Humanitix · AllEvents</p>
                </div>
            </footer>
        </div>
    );
}
