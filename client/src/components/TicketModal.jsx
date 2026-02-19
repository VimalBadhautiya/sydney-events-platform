import { useState } from 'react';
import axios from 'axios';
import './TicketModal.css';

const API_URL = import.meta.env.VITE_API_URL || '';

export default function TicketModal({ event, onClose }) {
    const [email, setEmail] = useState('');
    const [consent, setConsent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) { setError('Please enter your email'); return; }

        setLoading(true);
        setError('');
        try {
            const { data } = await axios.post(`${API_URL}/api/events/${event._id}/subscribe`, {
                email, consent
            });
            if (data.redirectUrl) {
                window.open(data.redirectUrl, '_blank');
            }
            onClose();
        } catch (err) {
            setError(err.response?.data?.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content animate-slideUp" onClick={e => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>✕</button>

                <div className="modal-header">
                    <div className="modal-icon">🎫</div>
                    <h2>Get Tickets</h2>
                    <p className="modal-event-name">{event.title}</p>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            className="input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            checked={consent}
                            onChange={e => setConsent(e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        <span>I agree to receive email notifications about this event</span>
                    </label>

                    {error && <p className="modal-error">{error}</p>}

                    <button type="submit" className="btn btn-primary btn-lg modal-submit" disabled={loading}>
                        {loading ? (
                            <span className="loading-dots">Processing...</span>
                        ) : (
                            <>Continue to Tickets →</>
                        )}
                    </button>

                    <p className="modal-disclaimer">
                        You'll be redirected to the original event page to complete your purchase.
                    </p>
                </form>
            </div>
        </div>
    );
}
