import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../services/api';
import toast from 'react-hot-toast';
import './Booking.css';

const Booking = () => {
    const { showId } = useParams();
    const [searchParams] = useSearchParams();
    const movieId = searchParams.get('movieId');
    const theatreId = searchParams.get('theatreId');
    const navigate = useNavigate();

    const [movie, setMovie] = useState(null);
    const [show, setShow] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [loading, setLoading] = useState(false);
    const [bookedSeats, setBookedSeats] = useState(['A5', 'A6', 'C4', 'E8', 'E9', 'F1']); // Mocking some already booked seats

    // Grid config: 8 rows (A-H), 12 columns
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const cols = Array.from({ length: 12 }, (_, i) => i + 1);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [movieRes, showRes] = await Promise.all([
                    api.get(`/movies/${movieId}`),
                    api.get(`/shows/${showId}`)
                ]);
                setMovie(movieRes.data);
                setShow(showRes.data);
            } catch (err) {
                toast.error('Could not fetch show details');
            }
        };
        fetchData();

        // Socket integration
        const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000');
        socket.emit('joinShow', showId);
        socket.on('seatUpdate', () => fetchData());
        return () => socket.disconnect();
    }, [showId, movieId]);

    const toggleSeat = (seatId) => {
        if (bookedSeats.includes(seatId)) return;
        setSelectedSeats(prev => 
            prev.includes(seatId) 
                ? prev.filter(s => s !== seatId) 
                : [...prev, seatId]
        );
    };

    const handleConfirmBooking = async () => {
        if (selectedSeats.length === 0) return toast.error('Please select at least one seat');
        setLoading(true);
        try {
            const res = await api.post('/bookings', {
                movieId,
                theatreId,
                showId,
                timing: show.timing,
                noOfSeats: selectedSeats.length,
                seat: selectedSeats.join(', ') // Save selected seat names
            });
            toast.success('Seats reserved! Proceeding to payment.');
            navigate(`/payment/${res.data._id}`);
        } catch (err) {
            toast.error(err.message || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    if (!show || !movie) return <div className="loader"><div className="spinner"></div></div>;

    const totalPrice = selectedSeats.length * show.price;

    return (
        <div className="booking-page">
            <div className="booking-container">
                {/* 1. Left Column: Seat Map */}
                <div className="seat-map-section">
                    <div className="screen-indicator"></div>
                    
                    <div className="seat-grid">
                        {rows.map(row => (
                            <div key={row} className="seat-row">
                                <span className="row-label">{row}</span>
                                {cols.map(col => {
                                    const seatId = `${row}${col}`;
                                    const isBooked = bookedSeats.includes(seatId);
                                    const isSelected = selectedSeats.includes(seatId);
                                    const isSpacer = col === 3 || col === 10; // Visual spacers for aisles

                                    return (
                                        <div key={seatId} style={{ display: 'flex', gap: 'inherit' }}>
                                            {isSpacer && <div className="seat spacer"></div>}
                                            <div 
                                                className={`seat ${isBooked ? 'occupied' : ''} ${isSelected ? 'selected' : ''}`}
                                                onClick={() => toggleSeat(seatId)}
                                            >
                                                {col}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>

                    <div className="seat-legend">
                        <div className="legend-item"><div className="legend-box available"></div> Available</div>
                        <div className="legend-item"><div className="legend-box selected"></div> Selected</div>
                        <div className="legend-item"><div className="legend-box occupied"></div> Sold</div>
                    </div>
                </div>

                {/* 2. Right Column: Summary Sidebar */}
                <div className="booking-summary-sidebar">
                    <div className="summary-header">
                        <h2>Booking Summary</h2>
                    </div>

                    <div className="selection-details">
                        <div className="detail-row">
                            <span className="label">Movie</span>
                            <span className="value">{movie.name}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Theatre</span>
                            <span className="value">{show.theatreId?.name}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Time</span>
                            <span className="value">{show.timing} | Today</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Seats ({selectedSeats.length})</span>
                            <span className="value selected-seats-list">
                                {selectedSeats.length > 0 ? selectedSeats.map(s => (
                                    <span key={s} className="seat-tag">{s}</span>
                                )) : <span style={{color: 'var(--text-muted)'}}>None</span>}
                            </span>
                        </div>
                    </div>

                    <div className="total-payment">
                        <span style={{ fontWeight: 600 }}>Amount Payable</span>
                        <span className="price">₹{totalPrice}</span>
                    </div>

                    <button 
                        className="btn btn-primary btn-full btn-lg" 
                        disabled={selectedSeats.length === 0 || loading}
                        onClick={handleConfirmBooking}
                    >
                        {loading ? 'Processing...' : `Pay ₹${totalPrice}`}
                    </button>
                    
                    <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Tickets are non-refundable 5 mins before show
                    </p>
                </div>
            </div>
            <div style={{ height: '4rem' }}></div>
        </div>
    );
};

export default Booking;

