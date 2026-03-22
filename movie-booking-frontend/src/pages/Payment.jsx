import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import './Payment.css';

const Payment = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

    useEffect(() => {
        const fetchBooking = async () => {
            try {
                const res = await api.get(`/bookings/${bookingId}`);
                setBooking(res.data);
            } catch (err) {
                toast.error('Could not fetch booking details');
                navigate('/');
            } finally {
                setLoading(false);
            }
        };
        fetchBooking();

        const timer = setInterval(() => {
            setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [bookingId]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handlePayment = async () => {
        setProcessing(true);
        try {
            await api.patch(`/bookings`, { status: "successfull" }, { params: { id: bookingId } });
            toast.success('🎉 Booking Successful! Enjoy your movie.');
            setTimeout(() => navigate('/'), 2000);
        } catch (err) {
            toast.error('Payment failed. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="loader"><div className="spinner"></div></div>;
    if (!booking) return null;

    return (
        <div className="payment-page">
            <div className="ticket-container">
                {/* Header */}
                <div className="ticket-header">
                    <h1>Order Summary</h1>
                    <div className="timer-box">
                        ⌛ Ticket reserved for {formatTime(timeLeft)}
                    </div>
                </div>

                <div className="ticket-body">
                    {/* Top Info */}
                    <div className="ticket-info-top">
                        <img src={booking.movieId?.poster || 'https://via.placeholder.com/150'} alt="" className="movie-poster-sm" />
                        <div className="ticket-main-info">
                            <h2>{booking.movieId?.name}</h2>
                            <span className="badge badge-success">English, 2D</span>
                        </div>
                    </div>

                    {/* Grid Info */}
                    <div className="ticket-details-grid">
                        <div className="detail-item">
                            <label>Theatre</label>
                            <span>{booking.theatreId?.name || 'Local Multiplex'}</span>
                        </div>
                        <div className="detail-item">
                            <label>Timing</label>
                            <span>{booking.timing} | Today</span>
                        </div>
                        <div className="detail-item">
                            <label>Seats ({booking.noOfSeats})</label>
                            <span style={{color: 'var(--accent)'}}>{booking.seat || 'Assigned'}</span>
                        </div>
                        <div className="detail-item">
                            <label>Order ID</label>
                            <span style={{fontSize: '0.8rem'}}>{bookingId.slice(-8).toUpperCase()}</span>
                        </div>
                    </div>

                    {/* Perforation */}
                    <div className="ticket-perforation">
                        <div className="perforation-circle left"></div>
                        <div className="perforation-line"></div>
                        <div className="perforation-circle right"></div>
                    </div>

                    {/* Breakdown */}
                    <div className="payment-breakdown">
                        <div className="breakdown-row">
                            <span>Tickets ({booking.noOfSeats} x ₹{booking.totalCost / booking.noOfSeats})</span>
                            <span>₹{booking.totalCost}</span>
                        </div>
                        <div className="breakdown-row">
                            <span>Convenience Fee</span>
                            <span>₹45.00</span>
                        </div>
                        <div className="breakdown-row total">
                            <span>Amount Payable</span>
                            <span>₹{booking.totalCost + 45}</span>
                        </div>
                    </div>

                    <div className="payment-actions">
                        <button 
                            className="btn btn-primary btn-full btn-lg" 
                            onClick={handlePayment}
                            disabled={processing || timeLeft === 0}
                        >
                            {processing ? 'Processing...' : `Pay ₹${booking.totalCost + 45}`}
                        </button>
                        <button className="btn btn-secondary btn-full" onClick={() => navigate('/')}>
                            Cancel Order
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payment;
