/**
 * CONCEPT EXPLANATION: GLOBAL AUTHENTICATION CONTEXT (AuthContext)
 * 
 * 1. React Context API: Declares a global context channel (`AuthContext`) to share user details,
 *    tokens, and auth functions across all views.
 * 2. Session Recovery on Startup: Uses a mounting hook (`useEffect`) to check if a token exists in
 *    the browser's local storage and reconstructs the active session state before rendering protected content.
 * 3. Token Caching: Persists authentication token strings locally to survive page refreshes.
 * 4. Wrapper Provider Component: exports `AuthProvider` that wraps `App` routing definitions in main.jsx.
 */
import { createContext, useState, useEffect } from 'react';
import api from '../api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Global auth states loaded across the frontend app
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore authentication state from localStorage on application startup
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/api/auth/login', { email, password });
      const { token, name } = response.data;
      
      const fullToken = token;
      const userPayload = { name, email };

      localStorage.setItem('token', fullToken);
      localStorage.setItem('user', JSON.stringify(userPayload));

      setToken(fullToken);
      setUser(userPayload);

      return { success: true };
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Login failed. Please check credentials.';
      return { success: false, message: errorMsg };
    }
  };

  const register = async (name, email, password) => {
    try {
      await api.post('/api/auth/register', { name, email, password });
      return { success: true };
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Registration failed.';
      return { success: false, message: errorMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    window.location.href = '/';
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
