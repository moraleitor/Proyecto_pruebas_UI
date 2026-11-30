import httpClient from '../api/httpClient';

const ENDPOINT = '/viajes/';

const viajesService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async getById(id) {
    const { data } = await httpClient.get(`${ENDPOINT}${id}/`);
    return data;
  },

  async create(payload) {
    const { data } = await httpClient.post(ENDPOINT, {
      ...payload,
      presupuesto: Number(payload.presupuesto),
      activo: true,
    });
    return data;
  },

  async update(id, payload) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      ...payload,
      ...(payload.presupuesto !== undefined
        ? { presupuesto: Number(payload.presupuesto) }
        : {}),
    });
    return data;
  },

  /**
   * Borrado lógico: marca el viaje como inactivo (activo: false)
   * sin eliminar físicamente el registro en la base de datos.
   */
  async softDelete(id) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      activo: false,
    });
    return data;
  },

  /**
   * Carga opcional bajo demanda de viajes de demostración en entorno local.
   */
  async loadDemoData() {
    const { data } = await httpClient.post(`${ENDPOINT}cargar-demo/`);
    return Array.isArray(data) ? data : [];
  },
};

export default viajesService;
