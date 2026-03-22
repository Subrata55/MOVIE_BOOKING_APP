import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('user'));
        } catch { return null; }
    });
    const [loading, setLoading] = useState(false);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const res = await api.post('/auth/signin', { email, password });
            const userData = res.data;
            localStorage.setItem('token', userData.token);
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            return userData;
        } finally {
            setLoading(false);
        }
    };

    const signup = async (name, email, password, userRole) => {
        setLoading(true);
        try {
            await api.post('/auth/signup', { name, email, password, userRole });
            // Auto-login after successful signup
            const userData = await login(email, password);
            return userData;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const isAuthenticated = !!user?.token;
    const isAdmin = user?.role === 'ADMIN';
    const isClient = user?.role === 'CLIENT';

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading, isAuthenticated, isAdmin, isClient }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};
