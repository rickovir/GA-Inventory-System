import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// Global function to clear auth and redirect (avoid circular import)
const handleAuthError = () => {
  console.log('Authentication error detected - clearing auth and redirecting');

  // Clear localStorage immediately
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('auth-user');
    window.location.href = '/auth/login';
  }
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  // Get token from localStorage to avoid circular import
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth-token') : null;
  console.log('API Request:', config.method?.toUpperCase(), config.url, 'Token:', !!token); // Debug log
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Adding Authorization header'); // Debug log
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.method?.toUpperCase(), response.config.url, 'Status:', response.status); // Debug log
    return response;
  },
  (error) => {
    console.error('API Error:', error.config?.method?.toUpperCase(), error.config?.url, 'Status:', error.response?.status); // Debug log
    if (error.response?.status === 401) {
      console.log('401 Unauthorized - Clearing auth and redirecting to login'); // Debug log
      handleAuthError();
    }
    return Promise.reject(error);
  }
);

export default api;