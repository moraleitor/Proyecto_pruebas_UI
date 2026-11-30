import axios from 'axios';
import { localRestAdapter } from './localRestAdapter';

export const TOKEN_STORAGE_KEY = 'travelmate_token';
export const USER_STORAGE_KEY = 'travelmate_user';

const API_BASE_URL = import.meta.env.VITE_API_URL?.trim();

const httpClient = axios.create({
  baseURL: API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  // Si VITE_API_URL no está configurada, utiliza el adaptador local persistente
  // para mantener exactamente los mismos endpoints y contratos REST sin errores de red.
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
      url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('travelmate:unauthorized'));
    }

    const normalizedMessage =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      error?.message ||
      'Ocurrió un error inesperado al comunicarse con el servidor.';

    error.userMessage = normalizedMessage;
    return Promise.reject(error);
  }
);

export const isRemoteApiConfigured = Boolean(API_BASE_URL);
export default httpClient;
