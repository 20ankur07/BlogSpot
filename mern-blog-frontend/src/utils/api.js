import axios from 'axios';

// Create a configured instance of axios
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Interceptor to add the auth token to every request
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['x-auth-token'] = token;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

export default api;
