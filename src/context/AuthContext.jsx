import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../api/httpClient';
import authService from '../services/authService';
import { DEFAULT_USER_AVATAR } from '../utils/constants';

const AuthContext = createContext(null);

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

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      const normalizedUser = {
        ...nextUser,
        avatar: nextUser.avatar || DEFAULT_USER_AVATAR,
      };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(normalizedUser));
      setUser(normalizedUser);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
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
        const profile = data.user || {
          username: identifier,
          email: identifier.includes('@') ? identifier : '',
          nombre: identifier,
        };
        persistSession(jwt, profile);
        return profile;
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ nombre, username, email, password }) => {
      setIsLoading(true);
      try {
        const data = await authService.register({
          nombre,
          username,
          email,
          password,
        });
        const jwt = data.access || data.token;
        const profile = data.user || { nombre, username, email };
        if (jwt) {
          persistSession(jwt, profile);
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
