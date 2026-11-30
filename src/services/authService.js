import httpClient from '../api/httpClient';

const authService = {
  async login({ identifier, password }) {
    const payload = identifier.includes('@')
      ? { email: identifier.trim(), password }
      : { username: identifier.trim(), password };
    const { data } = await httpClient.post('/auth/login/', payload);
    return data;
  },

  async register({ nombre, username, email, password }) {
    const { data } = await httpClient.post('/auth/register/', {
      nombre: nombre.trim(),
      username: username.trim(),
      email: email.trim(),
      password,
    });
    return data;
  },

  async getProfile() {
    const { data } = await httpClient.get('/auth/me/');
    return data;
  },

  async logout() {
    try {
      await httpClient.post('/auth/logout/');
    } catch {
      // El cierre de sesión local siempre debe completarse aunque el servidor no responda.
    }
  },
};

export default authService;
