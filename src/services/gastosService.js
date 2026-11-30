import httpClient from '../api/httpClient';

const ENDPOINT = '/gastos/';

const gastosService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async create(payload) {
    const { data } = await httpClient.post(ENDPOINT, {
      ...payload,
      viaje: Number(payload.viaje),
      monto: Number(payload.monto),
      activo: true,
    });
    return data;
  },

  async update(id, payload) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      ...payload,
      ...(payload.monto !== undefined ? { monto: Number(payload.monto) } : {}),
    });
    return data;
  },

  async updateApproval(id, estado_aprobacion) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      estado_aprobacion,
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

export default gastosService;
