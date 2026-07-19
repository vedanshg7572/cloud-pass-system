import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api.js';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('theme') === 'dark');

  // Custom Toast State
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Show Toast Helper
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
  };

  const closeToast = () => {
    setToast((prev) => ({ ...prev, show: false }));
  };

  // Sync dark mode class with state
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Verify and fetch profile on boot (Persistent Login)
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await api.get('/profile');
          if (res.data.success) {
            setUser(res.data.user);
          }
        } catch (error) {
          console.error('Session authentication validation failed:', error.message);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();

    // Listen to session expiry events from Axios interceptor
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
      showToast('Your session has expired. Please login again.', 'error');
    };

    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, []);

  // Login handler
  const loginUser = async (email, password) => {
    try {
      const res = await api.post('/login', { email, password });
      if (res.data.success) {
        setUser(res.data.user);
        setToken(res.data.token);
        localStorage.setItem('token', res.data.token);
        showToast('Successfully logged in!', 'success');
        return { success: true };
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Login failed. Please check credentials.';
      showToast(errMsg, 'error');
      return { success: false, message: errMsg };
    }
  };

  // Register handler
  const registerUser = async (name, email, password, role = 'passenger') => {
    try {
      const res = await api.post('/register', { name, email, password, role });
      if (res.data.success) {
        setUser(res.data.user);
        setToken(res.data.token);
        localStorage.setItem('token', res.data.token);
        showToast('Registration successful! Welcome.', 'success');
        return { success: true };
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Registration failed.';
      showToast(errMsg, 'error');
      return { success: false, message: errMsg };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      if (token) {
        await api.post('/logout');
      }
    } catch (error) {
      console.warn('Logout API cleanup warning:', error.message);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('token');
      showToast('Logged out successfully.', 'info');
    }
  };

  // Update Profile details helper
  const updateProfile = async (userData) => {
    try {
      const res = await api.put('/profile', userData);
      if (res.data.success) {
        setUser(res.data.user);
        showToast(res.data.message || 'Profile updated!', 'success');
        return { success: true };
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Failed to update profile.';
      showToast(errMsg, 'error');
      return { success: false, message: errMsg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        darkMode,
        setDarkMode,
        toast,
        showToast,
        closeToast,
        loginUser,
        registerUser,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
