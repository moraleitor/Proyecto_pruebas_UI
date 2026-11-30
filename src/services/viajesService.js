import httpClient from '../api/httpClient';

const ENDPOINT = '/viajes/';

function normalizeViaje(item) {
  if (!item) return item;
  const viajeId = item.id_viaje ?? item.id;
  return {
    ...item,
    id: viajeId,
    id_viaje: viajeId,
  };
}

const viajesService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    const list = Array.isArray(data) ? data : data?.results || [];
    return list.map(normalizeViaje);
  },

  async getById(id) {
    const { data } = await httpClient.get(`${ENDPOINT}${id}/`);
    return normalizeViaje(data);
  },

  async create(payload) {
    const body = {
      nombre: payload.nombre,
      fecha_inicio: payload.fecha_inicio,
      fecha_fin: payload.fecha_fin,
      presupuesto: payload.presupuesto !== undefined ? String(payload.presupuesto) : '0.00',
    };
    const { data } = await httpClient.post(ENDPOINT, body);
    return normalizeViaje(data);
  },

  async update(id, payload) {
    const body = { ...payload };
    if (body.presupuesto !== undefined) {
      body.presupuesto = String(body.presupuesto);
    }
    delete body.id;
    delete body.id_viaje;
    delete body.activo;

    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, body);
    return normalizeViaje(data);
  },

  async softDelete(id) {
    await httpClient.delete(`${ENDPOINT}${id}/`);
    return { id, id_viaje: id, activo: false };
  },
};

export default viajesService;