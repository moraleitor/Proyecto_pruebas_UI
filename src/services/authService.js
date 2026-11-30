import httpClient from '../api/httpClient';

const authService = {
  async login({ identifier, password }) {
    const loginValue = (identifier || '').trim();
    const { data } = await httpClient.post('/usuarios/login/', {
      usuario: loginValue,
      password,
    });
    return data;
  },

  async register({ nombre, username, usuario, correo, email, celular, password }) {
    const payload = {
      usuario: (usuario || username || '').trim(),
      correo: (correo || email || '').trim(),
      password,
    };
    if (nombre?.trim()) payload.nombre = nombre.trim();
    if (celular?.trim()) payload.celular = celular.trim();

    const { data } = await httpClient.post('/usuarios/registro/', payload);
    return data;
  },

  async getProfile() {
    const { data } = await httpClient.get('/usuarios/perfil/');
    return data;
  },

  async refreshToken(refresh) {
    const { data } = await httpClient.post('/usuarios/token/refresh/', { refresh });
    return data;
  },

  async logout() {
    // SimpleJWT no requiere endpoint obligatorio para cerrar sesión local
    return Promise.resolve();
  },
};

export default authService;