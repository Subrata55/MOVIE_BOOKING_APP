import { useState, useEffect } from 'react';
import api from '../services/api';
import './MyBookings.css';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await api.get('/bookings');
                setBookings(res.data || []);
            } catch (err) {
                console.error('Failed to fetch bookings', err);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    const getStatusBadge = (status) => {
        const map = {
            'SUCCESSFULL': 'badge-success',
            'IN_PROCESS': 'badge-warning',
            'CANCELLED': 'badge-error',
            'EXPIRED': 'badge-error'
        };
        return map[status] || 'badge-warning';
    };

    if (loading) return <div className="loader"><div className="spinner"></div></div>;

    return (
        <div className="container bookings-page">
            <div className="page-header">
                <h1>My Bookings</h1>
                <p>View your booking history</p>
            </div>

            {bookings.length === 0 ? (
                <div className="empty-state">
                    <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎟️</p>
                    <p>No bookings yet. Start exploring movies!</p>
                </div>
            ) : (
                <div className="bookings-list">
                    {bookings.map((b) => (
                        <div key={b._id} className="booking-item card">
                            <div className="booking-main">
                                <h3>{b.movieId?.name || 'Movie'}</h3>
                                <p className="booking-theatre">{b.theatreId?.name || 'Theatre'}</p>
                            </div>
                            <div className="booking-details">
                                <span>🕐 {b.timing}</span>
                                <span>💺 {b.noOfSeats} seats</span>
                                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>₹{b.totalCost}</span>
                                <span className={`badge ${getStatusBadge(b.status)}`}>{b.status}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyBookings;
