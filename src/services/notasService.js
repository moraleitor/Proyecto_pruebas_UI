import httpClient from '../api/httpClient';

const ENDPOINT = '/notas/';

const notasService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async create(payload) {
    const { data } = await httpClient.post(ENDPOINT, {
      ...payload,
      viaje: Number(payload.viaje),
      es_pendiente: Boolean(payload.es_pendiente),
      completada: Boolean(payload.completada),
      activo: true,
    });
    return data;
  },

  async update(id, payload) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      ...payload,
    });
    return data;
  },

  async toggleCompleted(id, completada) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      completada: Boolean(completada),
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

export default notasService;
