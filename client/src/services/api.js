import axios from 'axios';

const api = axios.create({
  baseURL: `${(typeof window !== 'undefined' && window.location) 
    ? `${window.location.protocol}//${window.location.host}` 
    : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060')}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
