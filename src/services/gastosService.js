import httpClient from '../api/httpClient';

const ENDPOINT = '/gastos/';

function normalizeGasto(item) {
  if (!item) return item;
  const gastoId = item.id_gasto ?? item.id;
  return {
    ...item,
    id: gastoId,
    id_gasto: gastoId,
  };
}

const gastosService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    const list = Array.isArray(data) ? data : data?.results || [];
    return list.map(normalizeGasto);
  },

  async create(payload) {
    const body = {
      viaje: Number(payload.viaje),
      descripcion: payload.descripcion?.trim(),
      categoria: payload.categoria?.trim(),
      monto: Number(payload.monto),
      fecha: payload.fecha,
    };
    const { data } = await httpClient.post(ENDPOINT, body);
    return normalizeGasto(data);
  },

  async update(id, payload) {
    const body = { ...payload };
    if (body.viaje !== undefined) body.viaje = Number(body.viaje);
    if (body.monto !== undefined) body.monto = Number(body.monto);
    delete body.id;
    delete body.id_gasto;
    delete body.activo;

    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, body);
    return normalizeGasto(data);
  },

  // Aprueba o rechaza un gasto pendiente: el back lo decide en POST /gastos/<id>/decision/
  async updateApproval(id, estado_aprobacion) {
    const { data } = await httpClient.post(`${ENDPOINT}${id}/decision/`, {
      decision: estado_aprobacion,
    });
    return normalizeGasto(data);
  },

  async softDelete(id) {
    await httpClient.delete(`${ENDPOINT}${id}/`);
    return { id, id_gasto: id, activo: false };
  },
};

export default gastosService;