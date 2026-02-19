import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

const API_URL = import.meta.env.VITE_API_URL || '';

function formatDate(dateStr) {
    if (!dateStr || dateStr === 'Check event page') return dateStr || 'TBA';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch { return dateStr; }
}

export default function DashboardPage() {
    const { user, loading: authLoading, logout } = useAuth();
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [statusCounts, setStatusCounts] = useState({});
    const [scraping, setScraping] = useState(false);

    // Filters
    const [city, setCity] = useState('Sydney');
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    useEffect(() => {
        if (!authLoading && !user) navigate('/login');
    }, [user, authLoading, navigate]);

    useEffect(() => {
        if (user) fetchEvents();
    }, [user, city, search, status, dateFrom, dateTo]);

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const params = { city, limit: 100 };
            if (search) params.search = search;
            if (status !== 'all') params.status = status;
            if (dateFrom) params.dateFrom = dateFrom;
            if (dateTo) params.dateTo = dateTo;
            const { data } = await axios.get(`${API_URL}/api/dashboard/events`, {
                params,
                withCredentials: true
            });
            setEvents(data.events);
            setStatusCounts(data.statusCounts || {});
        } catch (err) {
            if (err.response?.status === 401) navigate('/login');
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async (eventId) => {
        try {
            const notes = prompt('Add import notes (optional):') || '';
            await axios.put(`${API_URL}/api/dashboard/events/${eventId}/import`, { importNotes: notes }, { withCredentials: true });
            fetchEvents();
            if (selectedEvent?._id === eventId) {
                const { data } = await axios.get(`${API_URL}/api/events/${eventId}`);
                setSelectedEvent(data);
            }
        } catch (err) {
            alert('Import failed: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleScrape = async () => {
        setScraping(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/dashboard/scrape`, {}, { withCredentials: true });
            alert(`Scrape complete! ${data.stats?.new || 0} new, ${data.stats?.updated || 0} updated, ${data.stats?.inactive || 0} inactive`);
            fetchEvents();
        } catch (err) {
            alert('Scrape failed: ' + (err.response?.data?.error || err.message));
        } finally {
            setScraping(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    if (authLoading) {
        return (
            <div className="dash-loading">
                <div className="dash-loading__spinner"></div>
                <p>Loading...</p>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="dashboard">
            {/* Sidebar */}
            <aside className="dash-sidebar">
                <div className="dash-sidebar__header">
                    <Link to="/" className="dash-sidebar__brand">
                        <span>⚡</span>
                        <span className="gradient-text">Events</span>
                    </Link>
                </div>

                <div className="dash-sidebar__filters">
                    <h3 className="dash-sidebar__section-title">Filters</h3>

                    <div className="filter-group">
                        <label>City</label>
                        <select className="input" value={city} onChange={e => setCity(e.target.value)}>
                            <option value="Sydney">Sydney</option>
                            <option value="Melbourne">Melbourne</option>
                            <option value="Brisbane">Brisbane</option>
                            <option value="Perth">Perth</option>
                            <option value="Adelaide">Adelaide</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Search</label>
                        <input
                            className="input"
                            placeholder="Title, venue, keywords..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <label>Status</label>
                        <select className="input" value={status} onChange={e => setStatus(e.target.value)}>
                            <option value="all">All States</option>
                            <option value="new">New</option>
                            <option value="updated">Updated</option>
                            <option value="inactive">Inactive</option>
                            <option value="imported">Imported</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Date From</label>
                        <input type="date" className="input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                    </div>

                    <div className="filter-group">
                        <label>Date To</label>
                        <input type="date" className="input" value={dateTo} onChange={e => setDateTo(e.target.value)} />
                    </div>

                    <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleScrape} disabled={scraping}>
                        {scraping ? '⏳ Scraping...' : '🔄 Run Scraper'}
                    </button>
                </div>

                {/* Status Counts */}
                <div className="dash-sidebar__stats">
                    <h3 className="dash-sidebar__section-title">Status Overview</h3>
                    <div className="stat-pills">
                        <div className="stat-pill"><span className="status-tag new">new</span><span>{statusCounts.new || 0}</span></div>
                        <div className="stat-pill"><span className="status-tag updated">updated</span><span>{statusCounts.updated || 0}</span></div>
                        <div className="stat-pill"><span className="status-tag inactive">inactive</span><span>{statusCounts.inactive || 0}</span></div>
                        <div className="stat-pill"><span className="status-tag imported">imported</span><span>{statusCounts.imported || 0}</span></div>
                    </div>
                </div>

                <div className="dash-sidebar__footer">
                    <div className="dash-user">
                        {user.avatar && <img src={user.avatar} alt="" className="dash-user__avatar" />}
                        <div>
                            <div className="dash-user__name">{user.displayName}</div>
                            <div className="dash-user__email">{user.email}</div>
                        </div>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
                </div>
            </aside>

            {/* Main content */}
            <main className="dash-main">
                <div className="dash-main__header">
                    <h2>Event Management</h2>
                    <span className="dash-main__count">{events.length} events</span>
                </div>

                <div className="dash-layout">
                    {/* Table */}
                    <div className="dash-table-wrap">
                        {loading ? (
                            <div className="dash-table-loading">
                                {Array.from({ length: 8 }).map((_, i) => (
                                    <div key={i} className="skeleton" style={{ height: '48px', marginBottom: '4px' }}></div>
                                ))}
                            </div>
                        ) : events.length === 0 ? (
                            <div className="dash-empty">
                                <p>No events match your filters</p>
                            </div>
                        ) : (
                            <table className="dash-table">
                                <thead>
                                    <tr>
                                        <th>Status</th>
                                        <th>Event</th>
                                        <th>Date</th>
                                        <th>Venue</th>
                                        <th>Source</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {events.map(event => (
                                        <tr
                                            key={event._id}
                                            className={`dash-table__row ${selectedEvent?._id === event._id ? 'active' : ''}`}
                                            onClick={() => setSelectedEvent(event)}
                                        >
                                            <td><span className={`status-tag ${event.status}`}>{event.status}</span></td>
                                            <td className="dash-table__title">{event.title}</td>
                                            <td className="dash-table__date">{formatDate(event.dateTime)}</td>
                                            <td className="dash-table__venue">{event.venue}</td>
                                            <td className="dash-table__source">{event.sourceName}</td>
                                            <td>
                                                {event.status !== 'imported' ? (
                                                    <button
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={e => { e.stopPropagation(); handleImport(event._id); }}
                                                    >
                                                        Import
                                                    </button>
                                                ) : (
                                                    <span className="imported-badge">✓ Done</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Preview Panel */}
                    {selectedEvent && (
                        <div className="dash-preview animate-fadeIn">
                            <div className="dash-preview__header">
                                <h3>Event Details</h3>
                                <button className="btn btn-ghost btn-sm" onClick={() => setSelectedEvent(null)}>✕</button>
                            </div>

                            {selectedEvent.imageUrl && (
                                <img
                                    src={selectedEvent.imageUrl}
                                    alt={selectedEvent.title}
                                    className="dash-preview__image"
                                    onError={e => e.target.style.display = 'none'}
                                />
                            )}

                            <div className="dash-preview__body">
                                <span className={`status-tag ${selectedEvent.status}`}>{selectedEvent.status}</span>

                                <h4>{selectedEvent.title}</h4>

                                <div className="dash-preview__field">
                                    <span className="field-label">📅 Date</span>
                                    <span>{formatDate(selectedEvent.dateTime)}</span>
                                </div>

                                <div className="dash-preview__field">
                                    <span className="field-label">📍 Venue</span>
                                    <span>{selectedEvent.venue}</span>
                                </div>

                                {selectedEvent.address && (
                                    <div className="dash-preview__field">
                                        <span className="field-label">🏠 Address</span>
                                        <span>{selectedEvent.address}</span>
                                    </div>
                                )}

                                <div className="dash-preview__field">
                                    <span className="field-label">🏷️ Category</span>
                                    <span>{selectedEvent.category}</span>
                                </div>

                                <div className="dash-preview__field">
                                    <span className="field-label">🌐 Source</span>
                                    <span>{selectedEvent.sourceName}</span>
                                </div>

                                <div className="dash-preview__description">
                                    <span className="field-label">📝 Description</span>
                                    <p>{selectedEvent.description}</p>
                                </div>

                                {selectedEvent.importedAt && (
                                    <div className="dash-preview__import-info">
                                        <span className="field-label">📥 Imported</span>
                                        <p>By {selectedEvent.importedBy} on {new Date(selectedEvent.importedAt).toLocaleDateString()}</p>
                                        {selectedEvent.importNotes && <p className="import-notes">Notes: {selectedEvent.importNotes}</p>}
                                    </div>
                                )}

                                <div className="dash-preview__actions">
                                    <a href={selectedEvent.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                                        View Original ↗
                                    </a>
                                    {selectedEvent.status !== 'imported' && (
                                        <button className="btn btn-primary btn-sm" onClick={() => handleImport(selectedEvent._id)}>
                                            Import to Platform
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
