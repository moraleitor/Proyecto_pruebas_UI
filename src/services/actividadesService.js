import httpClient from '../api/httpClient';

const ENDPOINT = '/actividades/';

const actividadesService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async create(payload) {
    const { data } = await httpClient.post(ENDPOINT, {
      ...payload,
      viaje: Number(payload.viaje),
      activo: true,
    });
    return data;
  },

  async update(id, payload) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      ...payload,
      ...(payload.viaje !== undefined ? { viaje: Number(payload.viaje) } : {}),
    });
    return data;
  },

  async softDelete(id) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      activo: false,
    });
    return data;
  },
};

export default actividadesService;
