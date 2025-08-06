import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // Adjust this based on your API's base URL
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
