import axios from 'axios';

/**
 * Configure Axios client instance with base url, request headers injection, and 401 response interceptors.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '', // Dynamic cloud backend endpoint lookup
});

// Request interceptor injects the Bearer JWT token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor redirects unauthorized requests to Login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login if user is not on landing or login page
      const currentPath = window.location.pathname;
      if (currentPath !== '/' && currentPath !== '/login' && currentPath !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
