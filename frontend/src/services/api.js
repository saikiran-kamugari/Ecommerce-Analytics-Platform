import axios from 'axios';
import config from '../utils/config';

const api = axios.create({
  baseURL: config.api.endpoint,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
let getTokenFn = null;

export function setTokenProvider(fn) {
  getTokenFn = fn;
}

api.interceptors.request.use(async (reqConfig) => {
  if (getTokenFn) {
    try {
      const token = await getTokenFn();
      reqConfig.headers.Authorization = `Bearer ${token}`;
    } catch (err) {
      console.warn('Failed to get auth token:', err);
    }
  }
  return reqConfig;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'An error occurred';
    console.error('API Error:', message);
    return Promise.reject(new Error(message));
  }
);

// --- Analytics Endpoints ---

export async function fetchOverview(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return api.get(`/analytics/overview${queryString ? `?${queryString}` : ''}`);
}

export async function fetchRevenue(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return api.get(`/analytics/revenue${queryString ? `?${queryString}` : ''}`);
}

export async function fetchProducts(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return api.get(`/analytics/products${queryString ? `?${queryString}` : ''}`);
}

export async function fetchCustomers(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return api.get(`/analytics/customers${queryString ? `?${queryString}` : ''}`);
}

export async function fetchGeo(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return api.get(`/analytics/geo${queryString ? `?${queryString}` : ''}`);
}

export default api;
