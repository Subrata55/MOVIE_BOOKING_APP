import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import './MovieDetail.css';

const MovieDetail = () => {
    const { id } = useParams();
    const [movie, setMovie] = useState(null);
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedDate, setSelectedDate] = useState(new Date().getDate());

    // Generate next 7 days for the date picker
    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return {
            full: d,
            date: d.getDate(),
            day: d.toLocaleString('en-US', { weekday: 'short' }),
            month: d.toLocaleString('en-US', { month: 'short' })
        };
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [movieRes, showsRes] = await Promise.all([
                    api.get(`/movies/${id}`),
                    api.get('/shows', { params: { movieId: id } })
                ]);
                setMovie(movieRes.data);
                setShows(showsRes.data || []);
            } catch (err) {
                setError(err.message || 'Failed to load movie');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) return <div className="loader"><div className="spinner"></div></div>;
    if (error) return <div className="error-state container" style={{ marginTop: '2rem' }}>⚠️ {error}</div>;
    if (!movie) return <div className="empty-state container">Movie not found</div>;

    // Group shows by Theatre
    const groupedShows = shows.reduce((acc, show) => {
        const theatreName = show.theatreId?.name || 'Multiplex Cinema';
        if (!acc[theatreName]) acc[theatreName] = [];
        acc[theatreName].push(show);
        return acc;
    }, {});

    return (
        <div className="movie-detail">
            {/* 1. Hero Banner */}
            <section className="hero-banner">
                <div className="hero-background">
                    <img src={movie.poster} alt="" />
                </div>
                <div className="hero-overlay"></div>
                <div className="container">
                    <div className="hero-content-wrapper">
                        <div className="hero-poster-container">
                            <img src={movie.poster} alt={movie.name} />
                        </div>
                        <div className="hero-info-main">
                            <span className="badge badge-success" style={{ marginBottom: '1rem' }}>{movie.releaseStatus}</span>
                            <h1>{movie.name}</h1>
                            <div className="hero-badge-row">
                                <div className="rating-pill">
                                    <span>★</span> 8.9/10 <small>(24.5K Votes)</small>
                                </div>
                                <span className="badge badge-secondary">2D, 3D, IMAX</span>
                                <span className="badge badge-secondary">{movie.language}</span>
                            </div>
                            <p className="hero-summary">{movie.description}</p>
                            <div className="hero-cta">
                                <button className="btn btn-primary btn-lg" onClick={() => document.getElementById('tickets-section').scrollIntoView({ behavior: 'smooth' })}>
                                    Book Tickets
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="container detail-body">
                {/* 2. Left Column: About & Cast */}
                <div className="detail-left">
                    <section className="about-section">
                        <h2 className="section-head">About the Movie</h2>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
                            {movie.description}
                        </p>
                    </section>

                    <section className="cast-section" style={{ marginTop: '3rem' }}>
                        <h2 className="section-head">Cast & Crew</h2>
                        <div className="cast-grid">
                            {movie.casts?.map((actor, idx) => (
                                <div key={idx} className="cast-member">
                                    <div className="avatar-circle">
                                        <img src={`https://i.pravatar.cc/150?u=${actor}`} alt={actor} />
                                    </div>
                                    <span className="cast-name">{actor}</span>
                                    <span className="cast-role">Actor</span>
                                </div>
                            ))}
                            {/* Static placeholders if cast list is short */}
                            <div className="cast-member">
                                <div className="avatar-circle">
                                    <img src="https://i.pravatar.cc/150?u=director" alt={movie.director} />
                                </div>
                                <span className="cast-name">{movie.director}</span>
                                <span className="cast-role">Director</span>
                            </div>
                        </div>
                    </section>
                </div>

                {/* 3. Right Column: Showtimes Sidebar */}
                <div className="detail-right" id="tickets-section">
                    <div className="showtimes-box">
                        <h2 className="section-head" style={{ border: 'none', padding: 0 }}>Select Showtimes</h2>
                        
                        <div className="date-scroller">
                            {dates.map(d => (
                                <div 
                                    key={d.date} 
                                    className={`date-tab ${selectedDate === d.date ? 'active' : ''}`}
                                    onClick={() => setSelectedDate(d.date)}
                                >
                                    <span className="day">{d.day}</span>
                                    <span className="date">{d.date}</span>
                                    <span className="day">{d.month}</span>
                                </div>
                            ))}
                        </div>

                        <div className="shows-list">
                            {Object.entries(groupedShows).length === 0 ? (
                                <p className="empty-state">No shows available for the selected date.</p>
                            ) : Object.entries(groupedShows).map(([theatre, theatreShows]) => (
                                <div key={theatre} className="theatre-group">
                                    <div className="theatre-name">
                                        🏢 {theatre}
                                    </div>
                                    <div className="time-chips">
                                        {theatreShows.map(show => (
                                            <Link 
                                                to={`/booking/${show._id}?movieId=${id}&theatreId=${show.theatreId?._id}`} 
                                                key={show._id} 
                                                className="time-chip"
                                            >
                                                <span className="chip-time">{show.timing}</span>
                                                <span className="chip-theatre">{theatre}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1.5rem', textAlign: 'center' }}>
                            * Cancellation available as per policy
                        </p>
                    </div>
                </div>
            </div>
            <div style={{ height: '5rem' }}></div>
        </div>
    );
};

export default MovieDetail;

