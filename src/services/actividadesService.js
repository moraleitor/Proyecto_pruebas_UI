import httpClient from '../api/httpClient';

const ENDPOINT = '/actividades/';

function normalizeActividad(item) {
  if (!item) return item;
  const actividadId = item.id_actividad ?? item.id;
  return {
    ...item,
    id: actividadId,
    id_actividad: actividadId,
  };
}

const actividadesService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    const list = Array.isArray(data) ? data : data?.results || [];
    return list.map(normalizeActividad);
  },

  async create(payload) {
    const body = {
      viaje: Number(payload.viaje),
      nombre: payload.nombre?.trim(),
      descripcion: payload.descripcion?.trim() || '',
      fecha: payload.fecha,
      hora: payload.hora,
    };
    const { data } = await httpClient.post(ENDPOINT, body);
    return normalizeActividad(data);
  },

  async update(id, payload) {
    const body = { ...payload };
    if (body.viaje !== undefined) body.viaje = Number(body.viaje);
    delete body.id;
    delete body.id_actividad;
    delete body.activo;

    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, body);
    return normalizeActividad(data);
  },

  async softDelete(id) {
    await httpClient.delete(`${ENDPOINT}${id}/`);
    return { id, id_actividad: id, activo: false };
  },
};

export default actividadesService;