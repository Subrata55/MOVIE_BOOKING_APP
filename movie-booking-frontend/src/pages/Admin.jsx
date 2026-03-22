import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import './Admin.css';

const Admin = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [movies, setMovies] = useState([]);
    const [theatres, setTheatres] = useState([]);
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form Loading States
    const [adding, setAdding] = useState(false);
    
    // View States (list or form)
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'add'

    // Form Data States
    const [movieForm, setMovieForm] = useState({ name: '', description: '', posterUrl: '', trailerUrl: '', director: '', casts: '', releaseDate: '' });
    const [theatreForm, setTheatreForm] = useState({ name: '', city: '', pincode: '', description: '' });
    const [showForm, setShowForm] = useState({ movieId: '', theatreId: '', timing: '', totalSeats: 100, ticketPrice: 150 });

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const [moviesRes, theatresRes, showsRes] = await Promise.all([
                api.get('/movies'),
                api.get('/theatres'),
                api.get('/shows').catch(() => ({ data: [] })) // Fallback in case GET /shows acts up
            ]);
            setMovies(moviesRes.data || []);
            setTheatres(theatresRes.data || []);
            setShows(showsRes.data || []);
        } catch (error) {
            toast.error('Failed to load dashboard data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    // 1. ADD MOVIE
    const handleAddMovie = async (e) => {
        e.preventDefault();
        setAdding(true);
        try {
            const castsArray = movieForm.casts.split(',').map(c => c.trim()).filter(Boolean);
            await api.post('/movies', {
                name: movieForm.name,
                description: movieForm.description,
                poster: movieForm.posterUrl,
                trailerUrl: movieForm.trailerUrl,
                releaseDate: movieForm.releaseDate,
                director: movieForm.director,
                casts: castsArray,
                releaseStatus: "RELEASED"
            });
            toast.success('Movie added to catalog!');
            setMovieForm({ name: '', description: '', posterUrl: '', trailerUrl: '', director: '', casts: '', releaseDate: '' });
            setViewMode('list');
            fetchAllData();
        } catch (err) {
            toast.error(err.message || 'Error adding movie');
        } finally {
            setAdding(false);
        }
    };

    // 1.5 DELETE MOVIE
    const handleDeleteMovie = async (id) => {
        if (!window.confirm('Are you sure you want to delete this movie?')) return;
        try {
            await api.delete(`/movies/${id}`);
            toast.success('Movie removed');
            fetchAllData();
        } catch (err) {
            toast.error(err.message || 'Failed to delete movie');
        }
    };

    // 2. ADD THEATRE
    const handleAddTheatre = async (e) => {
        e.preventDefault();
        setAdding(true);
        try {
            await api.post('/theatres', {
                ...theatreForm,
                pincode: Number(theatreForm.pincode)
            });
            toast.success('Theatre added to network!');
            setTheatreForm({ name: '', city: '', pincode: '', description: '' });
            setViewMode('list');
            fetchAllData();
        } catch (err) {
            toast.error(err.message || 'Error adding theatre');
        } finally {
            setAdding(false);
        }
    };

    // 2.5 DELETE THEATRE
    const handleDeleteTheatre = async (id) => {
        if (!window.confirm('Are you sure you want to delete this theatre?')) return;
        try {
            await api.delete(`/theatres/${id}`);
            toast.success('Theatre removed');
            fetchAllData();
        } catch (err) {
            toast.error(err.message || 'Failed to delete theatre');
        }
    };

    // 3. SCHEDULE SHOW
    const handleScheduleShow = async (e) => {
        e.preventDefault();
        setAdding(true);
        try {
            await api.post('/shows', {
                movieId: showForm.movieId,
                theatreId: showForm.theatreId,
                timing: showForm.timing,
                noOfSeats: Number(showForm.totalSeats),
                price: Number(showForm.ticketPrice)
            });
            toast.success('Show scheduled successfully!');
            setShowForm(prev => ({ ...prev, timing: '' }));
            setViewMode('list');
            fetchAllData();
        } catch (err) {
            toast.error(err.message || 'Error scheduling show');
        } finally {
            setAdding(false);
        }
    };

    const renderDashboard = () => (
        <div className="dashboard-content">
            <div className="admin-header">
                <h2>Platform Overview</h2>
            </div>
            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-title">Total Movies</span>
                    <span className="stat-value">{movies.length}</span>
                </div>
                <div className="stat-card">
                    <span className="stat-title">Network Theatres</span>
                    <span className="stat-value">{theatres.length}</span>
                </div>
                <div className="stat-card">
                    <span className="stat-title">Active Shows</span>
                    <span className="stat-value">{shows.length}</span>
                </div>
            </div>
            
            <div className="admin-header" style={{ marginTop: '2rem' }}>
                <h3>Recent Movies</h3>
            </div>
            <div className="data-table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Director</th>
                            <th>Release Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {movies.slice(0, 5).map(m => (
                            <tr key={m._id}>
                                <td>{m.name}</td>
                                <td>{m.director}</td>
                                <td>{new Date(m.releaseDate).toLocaleDateString()}</td>
                                <td><span className="badge badge-success">{m.releaseStatus}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderMovies = () => (
        <div className="movies-content">
            <div className="admin-header">
                <h2>Movies Catalog</h2>
                <button className={`btn ${viewMode === 'add' ? 'btn-secondary' : 'btn-primary'}`} 
                        onClick={() => setViewMode(viewMode === 'list' ? 'add' : 'list')}>
                    {viewMode === 'list' ? '+ Add New Movie' : 'Back to Catalog'}
                </button>
            </div>

            {viewMode === 'list' ? (
                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Poster</th>
                                <th>Name</th>
                                <th>Language</th>
                                <th>Director</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {movies.length === 0 ? (
                                <tr><td colSpan="5" className="empty-data">No movies found in catalog.</td></tr>
                            ) : movies.map(m => (
                                <tr key={m._id}>
                                    <td><img src={m.poster} alt="" style={{width: 40, height: 60, borderRadius: 4, objectFit: 'cover'}}/></td>
                                    <td><strong>{m.name}</strong></td>
                                    <td>{m.language || 'N/A'}</td>
                                    <td>{m.director}</td>
                                    <td><button className="btn-delete" onClick={() => handleDeleteMovie(m._id)}>Delete</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="admin-form-container">
                    <form onSubmit={handleAddMovie} className="admin-form">
                        <div className="form-grid-2">
                            <div className="form-group">
                                <label>Movie Name</label>
                                <input type="text" value={movieForm.name} onChange={e => setMovieForm({...movieForm, name: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Release Date</label>
                                <input type="date" value={movieForm.releaseDate} onChange={e => setMovieForm({...movieForm, releaseDate: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Director</label>
                                <input type="text" value={movieForm.director} onChange={e => setMovieForm({...movieForm, director: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Cast (Comma separated)</label>
                                <input type="text" value={movieForm.casts} onChange={e => setMovieForm({...movieForm, casts: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Poster URL</label>
                                <input type="url" value={movieForm.posterUrl} onChange={e => setMovieForm({...movieForm, posterUrl: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Trailer URL</label>
                                <input type="url" value={movieForm.trailerUrl} onChange={e => setMovieForm({...movieForm, trailerUrl: e.target.value})} required />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Synopsis / Description</label>
                            <textarea rows={4} value={movieForm.description} onChange={e => setMovieForm({...movieForm, description: e.target.value})} required />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={adding}>
                            {adding ? 'Adding...' : 'Publish Movie'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );

    const renderTheatres = () => (
        <div className="theatres-content">
            <div className="admin-header">
                <h2>Theatre Network</h2>
                <button className={`btn ${viewMode === 'add' ? 'btn-secondary' : 'btn-primary'}`} 
                        onClick={() => setViewMode(viewMode === 'list' ? 'add' : 'list')}>
                    {viewMode === 'list' ? '+ Add New Theatre' : 'Back to Network'}
                </button>
            </div>

            {viewMode === 'list' ? (
                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>City</th>
                                <th>Pincode</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {theatres.length === 0 ? (
                                <tr><td colSpan="4" className="empty-data">No theatres in network.</td></tr>
                            ) : theatres.map(t => (
                                <tr key={t._id}>
                                    <td><strong>{t.name}</strong></td>
                                    <td>{t.city}</td>
                                    <td>{t.pincode}</td>
                                    <td><button className="btn-delete" onClick={() => handleDeleteTheatre(t._id)}>Delete</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="admin-form-container">
                    <form onSubmit={handleAddTheatre} className="admin-form">
                        <div className="form-group">
                            <label>Theatre Name</label>
                            <input type="text" value={theatreForm.name} onChange={e => setTheatreForm({...theatreForm, name: e.target.value})} required />
                        </div>
                        <div className="form-grid-2">
                            <div className="form-group">
                                <label>City</label>
                                <input type="text" value={theatreForm.city} onChange={e => setTheatreForm({...theatreForm, city: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Pincode</label>
                                <input type="number" value={theatreForm.pincode} onChange={e => setTheatreForm({...theatreForm, pincode: e.target.value})} required />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Address / Description</label>
                            <textarea rows={3} value={theatreForm.description} onChange={e => setTheatreForm({...theatreForm, description: e.target.value})} />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={adding}>
                            {adding ? 'Adding...' : 'Add Theatre'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );

    const renderShows = () => (
        <div className="shows-content">
            <div className="admin-header">
                <h2>Shows / Screenings</h2>
                <button className={`btn ${viewMode === 'add' ? 'btn-secondary' : 'btn-primary'}`} 
                        onClick={() => setViewMode(viewMode === 'list' ? 'add' : 'list')}>
                    {viewMode === 'list' ? '+ Schedule Show' : 'Back to Shows'}
                </button>
            </div>

            {viewMode === 'list' ? (
                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Movie</th>
                                <th>Theatre</th>
                                <th>Timing</th>
                                <th>Seats / Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shows.length === 0 ? (
                                <tr><td colSpan="4" className="empty-data">No active shows scheduled.</td></tr>
                            ) : shows.map(s => (
                                <tr key={s._id}>
                                    <td><strong>{s.movieId?.name || 'Unknown Movie'}</strong></td>
                                    <td>{s.theatreId?.name || 'Unknown Theatre'}</td>
                                    <td>{s.timing}</td>
                                    <td>{s.noOfSeats} seats @ ₹{s.price}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="admin-form-container">
                    <form onSubmit={handleScheduleShow} className="admin-form">
                        <div className="form-group">
                            <label>Select Movie</label>
                            <select value={showForm.movieId} onChange={e => setShowForm({...showForm, movieId: e.target.value})} required>
                                <option value="">-- Choose a Movie --</option>
                                {movies.map(movie => (
                                    <option key={movie._id} value={movie._id}>{movie.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Select Theatre</label>
                            <select value={showForm.theatreId} onChange={e => setShowForm({...showForm, theatreId: e.target.value})} required>
                                <option value="">-- Choose a Theatre --</option>
                                {theatres.map(t => (
                                    <option key={t._id} value={t._id}>{t.name} ({t.city})</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-grid-2">
                            <div className="form-group">
                                <label>Show Timing</label>
                                <input type="text" placeholder="e.g. 18:30" value={showForm.timing} onChange={e => setShowForm({...showForm, timing: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Ticket Price (₹)</label>
                                <input type="number" value={showForm.ticketPrice} onChange={e => setShowForm({...showForm, ticketPrice: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Total Capacity (Seats)</label>
                                <input type="number" value={showForm.totalSeats} onChange={e => setShowForm({...showForm, totalSeats: e.target.value})} required />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={adding}>
                            {adding ? 'Scheduling...' : 'Schedule Show'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );

    if (loading) return <div className="loader"><div className="spinner"></div></div>;

    const renderContent = () => {
        switch(activeTab) {
            case 'dashboard': return renderDashboard();
            case 'movies': return renderMovies();
            case 'theatres': return renderTheatres();
            case 'shows': return renderShows();
            default: return renderDashboard();
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    Admin Portal
                </div>
                <ul className="sidebar-nav">
                    <li className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => { setActiveTab('dashboard'); setViewMode('list'); }}>
                        📊 Dashboard
                    </li>
                    <li className={activeTab === 'movies' ? 'active' : ''} onClick={() => { setActiveTab('movies'); setViewMode('list'); }}>
                        🎬 Movies Catalog
                    </li>
                    <li className={activeTab === 'theatres' ? 'active' : ''} onClick={() => { setActiveTab('theatres'); setViewMode('list'); }}>
                        🏢 Theatre Network
                    </li>
                    <li className={activeTab === 'shows' ? 'active' : ''} onClick={() => { setActiveTab('shows'); setViewMode('list'); }}>
                        📅 Scenings/Shows
                    </li>
                </ul>

                <div className="sidebar-footer">
                    <div className="admin-user-info">
                        <div className="user-avatar">
                            {(user?.name || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                            <span className="user-name">{user?.name}</span>
                            <span className="user-role">Administrator</span>
                        </div>
                    </div>
                    <button className="btn-logout-admin" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </aside>
            <main className="admin-main">
                {renderContent()}
            </main>
        </div>
    );
};

export default Admin;
