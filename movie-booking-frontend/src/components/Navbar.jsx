import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import './Navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Do not show navbar on admin page
    if (location.pathname === '/admin') return null;

    return (
        <nav className="navbar">
            <div className="container navbar-container">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon">🎬</span>
                    <span className="brand-text">Movie<span className="brand-accent">Booker</span></span>
                </Link>

                <div className="navbar-links">
                    {!isAdmin && (
                        <>
                            <Link to="/" className="nav-link">Movies</Link>
                            {isAuthenticated && (
                                <Link to="/bookings" className="nav-link">My Bookings</Link>
                            )}
                        </>
                    )}
                    {isAdmin && (
                        <Link to="/admin" className="nav-link">Admin</Link>
                    )}
                </div>

                <div className="navbar-actions">
                    <ThemeToggle />
                    {isAuthenticated ? (
                        <div className="user-menu">
                            <span className="user-name">{user?.name || user?.email}</span>
                            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
