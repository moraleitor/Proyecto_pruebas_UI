import axios from 'axios';
import { localRestAdapter } from './localRestAdapter';

export const TOKEN_STORAGE_KEY = 'travelmate_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'travelmate_refresh_token';
export const USER_STORAGE_KEY = 'travelmate_user';

// Dirección del back. Si VITE_API_URL no está definida, en desarrollo se usa el back local
// (http://localhost:8000). Para usar la API falsa local se define VITE_API_URL vacía.
const RAW_API_URL = (
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://localhost:8000' : '')
).trim();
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

// Rutas públicas: no necesitan sesión, así que nunca se les manda el token guardado
// (un token vencido haría que el back rechace el registro o el login).
const PUBLIC_PATHS = [
  '/usuarios/login',
  '/usuarios/registro',
  '/usuarios/token/refresh',
];

httpClient.interceptors.request.use(
  (config) => {
    const url = config.url || '';
    const isPublic = PUBLIC_PATHS.some((path) => url.includes(path));
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token && !isPublic) {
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