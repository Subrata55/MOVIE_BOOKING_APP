import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/mba/api/v1'
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['x-access-token'] = token;
    }
    return config;
});

// Handle response errors globally
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const data = error.response?.data;
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(data || { message: 'Network error' });
    }
);

export default api;
