import axios from 'axios';

// Replace with your local backend URL or production URL
const API_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Connection': 'close',
  },
});

// Add a request interceptor to attach the Sanctum token
api.interceptors.request.use(
  (config) => {
    // In a real app, you would get this from localStorage or a state manager like Zustand/Redux
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle 401 globally and retry on Network Error
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    
    // Retry logic for Network Errors
    if (error.message === 'Network Error' && !config._retry) {
      config._retry = true;
      // Wait for 1 second before retrying
      await new Promise(resolve => setTimeout(resolve, 1000));
      return api(config);
    }

    if (error.response && error.response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
