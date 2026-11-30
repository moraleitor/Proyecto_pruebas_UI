import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  REFRESH_TOKEN_STORAGE_KEY,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../api/httpClient';
import authService from '../services/authService';
import { DEFAULT_USER_AVATAR } from '../utils/constants';

const AuthContext = createContext(null);

function normalizeUserProfile(rawUser, fallback = {}) {
  if (!rawUser && !fallback.usuario && !fallback.correo) return null;
  const source = rawUser || {};
  const usuario = source.usuario || source.username || fallback.usuario || '';
  const correo = source.correo || source.email || fallback.correo || '';
  return {
    ...source,
    id: source.id_usuario ?? source.id ?? fallback.id ?? null,
    id_usuario: source.id_usuario ?? source.id ?? fallback.id_usuario ?? null,
    usuario,
    username: usuario,
    correo,
    email: correo,
    nombre: source.nombre || usuario || correo,
    avatar: source.avatar || DEFAULT_USER_AVATAR,
  };
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  const persistSession = useCallback((nextToken, nextUser, refreshToken = null) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      setToken(nextToken);
    }
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
    }
    const normalized = normalizeUserProfile(nextUser);
    if (normalized) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(normalized));
      setUser(normalized);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('travelmate:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('travelmate:unauthorized', handleUnauthorized);
    };
  }, [clearSession]);

  const login = useCallback(
    async ({ identifier, password }) => {
      setIsLoading(true);
      try {
        const data = await authService.login({ identifier, password });
        const jwt = data.access || data.token;
        const rawUser = data.usuario || data.user || { usuario: identifier };
        const profile = normalizeUserProfile(rawUser, { usuario: identifier });
        persistSession(jwt, profile, data.refresh);
        return profile;
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ nombre, username, usuario, correo, email, celular, password }) => {
      setIsLoading(true);
      try {
        const resolvedUsuario = usuario || username;
        const resolvedCorreo = correo || email;
        const data = await authService.register({
          nombre,
          usuario: resolvedUsuario,
          correo: resolvedCorreo,
          celular,
          password,
        });
        const profile = normalizeUserProfile(data, {
          nombre,
          usuario: resolvedUsuario,
          correo: resolvedCorreo,
        });
        if (data.access || data.token) {
          persistSession(data.access || data.token, profile, data.refresh);
        }
        return profile;
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      isLoading,
      login,
      register,
      logout,
    }),
    [user, token, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return context;
}