import axios from 'axios';

export const productApi = axios.create({
  baseURL: import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:8081/api',
  timeout: 10000,
});

export const orderApi = axios.create({
  baseURL: import.meta.env.VITE_ORDER_API_URL || 'http://localhost:8082/api',
  timeout: 10000,
});

export const userApi = axios.create({
  baseURL: import.meta.env.VITE_USER_API_URL || 'http://localhost:8083/api',
  timeout: 10000,
});
