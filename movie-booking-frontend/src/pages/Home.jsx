import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Home.css';

const Home = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();

    const categories = ['All', 'Hindi', 'English', 'Telugu', 'Tamil', 'Action', 'Drama', 'Comedy'];

    const fetchMovies = async (name = '', lang = '') => {
        setLoading(true);
        try {
            const params = { limit: 20 };
            if (name) params.name = name;
            // The backend might not support specialized lang filters yet, 
            // but we can filter locally or prepare for it.
            const res = await api.get('/movies', { params });
            let data = res.data || [];
            
            if (activeCategory !== 'All' && !name) {
                // Simple client-side filtering for demonstration if backend doesn't support
                data = data.filter(m => 
                    m.language?.toLowerCase() === activeCategory.toLowerCase() || 
                    m.description?.toLowerCase().includes(activeCategory.toLowerCase())
                );
            }

            setMovies(data);
            setError(null);
        } catch (err) {
            setError(err.message || 'Failed to fetch movies');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies(search);
    }, [activeCategory]);

    // Carousel Auto-play
    useEffect(() => {
        if (movies.length > 0) {
            const timer = setInterval(() => {
                setCurrentSlide(prev => (prev + 1) % Math.min(movies.length, 5));
            }, 5000);
            return () => clearInterval(timer);
        }
    }, [movies]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchMovies(search);
    };

    const HeroCarousel = () => {
        const heroMovies = movies.slice(0, 5);
        if (heroMovies.length === 0) return null;

        return (
            <div className="hero-carousel">
                {heroMovies.map((movie, index) => (
                    <div 
                        key={movie._id} 
                        className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
                        onClick={() => navigate(`/movies/${movie._id}`)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="hero-image-wrapper">
                            <img src={movie.poster} alt={movie.name} />
                            <div className="hero-content">
                                <div className="hero-text">
                                    <span className="badge badge-success" style={{ marginBottom: '1rem' }}>Featured Now</span>
                                    <h2>{movie.name}</h2>
                                    <div className="hero-meta">
                                        <span>★ 9.2/10</span>
                                        <span>•</span>
                                        <span>{movie.language}</span>
                                        <span>•</span>
                                        <span>{movie.director}</span>
                                    </div>
                                    <button className="btn btn-primary">Book Now</button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="page-home">
            <HeroCarousel />

            <div className="container">
                <div className="home-controls">
                    <div className="filter-row">
                        <div className="category-filters">
                            {categories.map(cat => (
                                <button 
                                    key={cat} 
                                    className={`category-chip ${activeCategory === cat ? 'active' : ''}`}
                                    onClick={() => setActiveCategory(cat)}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        
                        <div className="search-container">
                            <form className="search-input-wrapper" onSubmit={handleSearch}>
                                <span className="search-icon">🔍</span>
                                <input
                                    type="text"
                                    placeholder="Search for Movies, Events..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </form>
                        </div>
                    </div>
                </div>

                <div className="section-title">
                    <span>🎬</span> Recommended Movies
                </div>

                {loading ? (
                    <div className="loader"><div className="spinner"></div></div>
                ) : error ? (
                    <div className="error-state">
                        <p>⚠️ {error}</p>
                        <button className="btn btn-secondary" onClick={() => fetchMovies()} style={{ marginTop: '1rem' }}>Retry</button>
                    </div>
                ) : movies.length === 0 ? (
                    <div className="empty-state">
                        <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎭</p>
                        <p>No movies found in this category.</p>
                    </div>
                ) : (
                    <div className="movie-grid">
                        {movies.map((movie) => (
                            <div key={movie._id} className="movie-card-premium" onClick={() => navigate(`/movies/${movie._id}`)}>
                                <div className="poster-box">
                                    <img src={movie.poster} alt={movie.name} loading="lazy" />
                                    <div className="rating-badge">★ 8.5</div>
                                    <div className="card-overlay">
                                        <button className="btn btn-primary btn-sm btn-full">Book Experience</button>
                                    </div>
                                </div>
                                <div className="movie-item-info">
                                    <h3>{movie.name}</h3>
                                    <div className="movie-item-meta">
                                        <span>{movie.language}</span>
                                        <span>•</span>
                                        <span>UA</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div style={{ height: '5rem' }}></div>
        </div>
    );
};

export default Home;

