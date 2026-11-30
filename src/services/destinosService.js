import httpClient from '../api/httpClient';

const ENDPOINT = '/destinos/';

function normalizeDestino(item) {
  if (!item) return item;
  const destinoId = item.id_destino ?? item.id;
  return {
    ...item,
    id: destinoId,
    id_destino: destinoId,
  };
}

const destinosService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    const list = Array.isArray(data) ? data : data?.results || [];
    return list.map(normalizeDestino);
  },

  async create(payload) {
    const { data } = await httpClient.post(ENDPOINT, {
      viaje: Number(payload.viaje),
      nombre: payload.nombre?.trim(),
      latitud: Number(payload.latitud),
      longitud: Number(payload.longitud),
    });
    return normalizeDestino(data);
  },

  async update(id, payload) {
    const body = { ...payload };
    if (body.viaje !== undefined) body.viaje = Number(body.viaje);
    if (body.latitud !== undefined) body.latitud = Number(body.latitud);
    if (body.longitud !== undefined) body.longitud = Number(body.longitud);
    delete body.id;
    delete body.id_destino;
    delete body.activo;

    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, body);
    return normalizeDestino(data);
  },

  async softDelete(id) {
    await httpClient.delete(`${ENDPOINT}${id}/`);
    return { id, id_destino: id, activo: false };
  },
};

export default destinosService;