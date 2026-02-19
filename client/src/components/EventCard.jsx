import { useState } from 'react';
import TicketModal from './TicketModal';
import './EventCard.css';

function formatDate(dateStr) {
    if (!dateStr || dateStr === 'Check event page') return dateStr || 'Date TBA';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('en-AU', {
            weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
            hour: 'numeric', minute: '2-digit'
        });
    } catch { return dateStr; }
}

export default function EventCard({ event, index = 0 }) {
    const [showModal, setShowModal] = useState(false);
    const [imgError, setImgError] = useState(false);

    const categoryColors = {
        'Music': '#6366f1',
        'Food & Drink': '#f59e0b',
        'Arts': '#ec4899',
        'Sports': '#10b981',
        'Business': '#3b82f6',
        'Technology': '#8b5cf6',
        'Health & Wellness': '#14b8a6',
        'Comedy': '#f97316',
        'Festival': '#e11d48',
    };

    const catColor = categoryColors[event.category] || '#6366f1';

    return (
        <>
            <div className="event-card animate-fadeIn" style={{ animationDelay: `${index * 60}ms` }}>
                <div className="event-card__image">
                    {event.imageUrl && !imgError ? (
                        <img
                            src={event.imageUrl}
                            alt={event.title}
                            onError={() => setImgError(true)}
                            loading="lazy"
                        />
                    ) : (
                        <div className="event-card__placeholder">
                            <span>🎪</span>
                        </div>
                    )}
                    <div className="event-card__category" style={{ background: catColor }}>
                        {event.category || 'Event'}
                    </div>
                </div>

                <div className="event-card__body">
                    <h3 className="event-card__title">{event.title}</h3>

                    <div className="event-card__meta">
                        <div className="event-card__meta-item">
                            <span className="meta-icon">📅</span>
                            <span>{formatDate(event.dateTime)}</span>
                        </div>
                        <div className="event-card__meta-item">
                            <span className="meta-icon">📍</span>
                            <span>{event.venue || 'Sydney, NSW'}</span>
                        </div>
                    </div>

                    <p className="event-card__description">
                        {event.description?.substring(0, 120)}{event.description?.length > 120 ? '...' : ''}
                    </p>

                    <div className="event-card__footer">
                        <span className="event-card__source">
                            via {event.sourceName}
                        </span>
                        <button
                            className="btn btn-primary btn-sm event-card__cta"
                            onClick={() => setShowModal(true)}
                        >
                            GET TICKETS
                        </button>
                    </div>
                </div>
            </div>

            {showModal && <TicketModal event={event} onClose={() => setShowModal(false)} />}
        </>
    );
}
