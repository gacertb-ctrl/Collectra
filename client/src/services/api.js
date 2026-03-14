import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle 401s globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth endpoints
// Auth endpoints
export const login = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');
export const updateProfile = (data) => api.put('/auth/profile', data);
export const changePassword = (data) => api.put('/auth/change-password', data);

// Customer endpoints
export const getCustomers = () => api.get('/customers');
export const createCustomer = (data) => api.post('/customers', data);
export const deleteCustomer = (id) => api.delete(`/customers/${id}`);

// Chit endpoints
export const getChits = () => api.get('/chits');
export const createChit = (data) => api.post('/chits', data);
export const getChitDetails = (id) => api.get(`/chits/${id}`);
export const addChitMember = (id, data) => api.post(`/chits/${id}/add-member`, data);
export const makeChitPayment = (data) => api.post('/chits/payment', data);
export const processChitPayout = (data) => api.post('/chits/payout', data);

// Loan endpoints
export const getLoans = () => api.get('/loans');
export const createLoan = (data) => api.post('/loans', data);

// Collection endpoints
export const getCollections = () => api.get('/collections');
export const getCollectionsToday = () => api.get('/collections/today');
export const createCollection = (data) => api.post('/collections', data);

// Agent endpoints
export const getAgents = () => api.get('/agents');
export const createAgent = (data) => api.post('/agents', data);
export const updateAgent = (id, data) => api.put(`/agents/${id}`, data);
export const deleteAgent = (id) => api.delete(`/agents/${id}`);

// Expense endpoints
export const getExpenses = () => api.get('/expenses');
export const createExpense = (data) => api.post('/expenses', data);

// Report endpoints
export const getDailyCollectionReport = () => api.get('/reports/daily-collection');
export const getDashboardStats = () => api.get('/reports/dashboard');

export default api;
