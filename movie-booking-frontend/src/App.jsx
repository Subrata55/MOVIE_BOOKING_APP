import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import './styles/theme.css';

// Phase 9: Lazy load all page components for code splitting
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const MovieDetail = lazy(() => import('./pages/MovieDetail'));
const Booking = lazy(() => import('./pages/Booking'));
const Payment = lazy(() => import('./pages/Payment'));
const MyBookings = lazy(() => import('./pages/MyBookings'));
const Admin = lazy(() => import('./pages/Admin'));

const PageLoader = () => (
    <div className="loader" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
    </div>
);

function App() {
    return (
        <ErrorBoundary>
            <ThemeProvider>
                <AuthProvider>
                    <BrowserRouter>
                        <Navbar />
                        <Suspense fallback={<PageLoader />}>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/signup" element={<Signup />} />
                                <Route path="/movies/:id" element={<MovieDetail />} />
                                <Route path="/booking/:showId" element={
                                    <ProtectedRoute><Booking /></ProtectedRoute>
                                } />
                                <Route path="/payment/:bookingId" element={
                                    <ProtectedRoute><Payment /></ProtectedRoute>
                                } />
                                <Route path="/bookings" element={
                                    <ProtectedRoute><MyBookings /></ProtectedRoute>
                                } />
                                <Route path="/admin" element={
                                    <ProtectedRoute adminOnly={true}><Admin /></ProtectedRoute>
                                } />
                            </Routes>
                        </Suspense>
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                style: {
                                    background: 'var(--bg-card)',
                                    color: 'var(--text-primary)',
                                    border: '1px solid var(--border)',
                                },
                            }}
                        />
                    </BrowserRouter>
                </AuthProvider>
            </ThemeProvider>
        </ErrorBoundary>
    );
}

export default App;
