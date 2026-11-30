import axios from 'axios';
import { localRestAdapter } from './localRestAdapter';

export const TOKEN_STORAGE_KEY = 'travelmate_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'travelmate_refresh_token';
export const USER_STORAGE_KEY = 'travelmate_user';

const RAW_API_URL = import.meta.env.VITE_API_URL?.trim();
const API_BASE_URL = RAW_API_URL ? RAW_API_URL.replace(/\/+$/, '') : '';

const httpClient = axios.create({
  baseURL: API_BASE_URL || '/',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  adapter: API_BASE_URL ? undefined : localRestAdapter,
});

httpClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthRequest =
      url.includes('/usuarios/login') || url.includes('/usuarios/registro');

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('travelmate:unauthorized'));
    }

    const data = error?.response?.data;
    const firstFieldError =
      data && typeof data === 'object'
        ? Object.values(data)
            .flat()
            .find((msg) => typeof msg === 'string')
        : null;

    const normalizedMessage =
      data?.detail ||
      data?.message ||
      firstFieldError ||
      error?.message ||
      'Ocurrió un error inesperado al comunicarse con el servidor.';

    error.userMessage = normalizedMessage;
    return Promise.reject(error);
  }
);

export const isRemoteApiConfigured = Boolean(API_BASE_URL);
export default httpClient;