/**
 * CONCEPT EXPLANATION: AXIOS HTTP CLIENT & INTERCEPTORS (api.js)
 * 
 * 1. Environment Variable Injection: Sets the base URL using `import.meta.env.VITE_API_URL` when
 *    deployed in cloud environments (like Vercel), falling back to relative paths for local Vite proxy rules.
 * 2. Request Interceptors: Automatically checks local storage for active JWT tokens and inserts them
 *    as "Authorization: Bearer <token>" headers on every outgoing HTTP request, decoupling token handling from pages.
 * 3. Response Interceptors: Globally catches "401 Unauthorized" failures. If session tokens expire or are
 *    invalid, it intercepts the error, flushes the browser state, and programmatically routes the user to /login.
 */
import axios from 'axios';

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
