import axios from 'axios';

// Instantiate Axios client targeting the environment API endpoint
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT bearer token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Intercept Session Expiration/Auth failures
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If unauthorized (unauthenticated, token expired or suspended), clear storage and emit event or handle gracefully
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Check if it's a token expiration or account suspension
      const isSuspended = error.response.data && error.response.data.message.includes('suspended');
      
      // Auto-logout only on invalid sessions, not general validations
      if (error.response.data.message.includes('expired') || error.response.data.message.includes('authorized') || isSuspended) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Dispatch custom event to notify AuthContext to sync state without window reload
        window.dispatchEvent(new Event('auth-expired'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
