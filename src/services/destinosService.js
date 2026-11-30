import httpClient from '../api/httpClient';

const ENDPOINT = '/destinos/';

const destinosService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async create(payload) {
    const { data } = await httpClient.post(ENDPOINT, {
      ...payload,
      viaje: Number(payload.viaje),
      latitud: Number(payload.latitud),
      longitud: Number(payload.longitud),
      activo: true,
    });
    return data;
  },

  async update(id, payload) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      ...payload,
      ...(payload.viaje !== undefined ? { viaje: Number(payload.viaje) } : {}),
      ...(payload.latitud !== undefined
        ? { latitud: Number(payload.latitud) }
        : {}),
      ...(payload.longitud !== undefined
        ? { longitud: Number(payload.longitud) }
        : {}),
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

export default destinosService;
