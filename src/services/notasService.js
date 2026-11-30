import httpClient from '../api/httpClient';

const ENDPOINT = '/notas/';

function normalizeNota(item) {
  if (!item) return item;
  const notaId = item.id_nota ?? item.id;
  return {
    ...item,
    id: notaId,
    id_nota: notaId,
    contenido: item.contenido ?? item.descripcion ?? '',
    es_pendiente: Boolean(item.es_pendiente),
    completada: Boolean(item.completada),
  };
}

const notasService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    const list = Array.isArray(data) ? data : data?.results || [];
    return list.map(normalizeNota);
  },

  async create(payload) {
    const body = {
      viaje: Number(payload.viaje),
      contenido: payload.contenido?.trim() || '',
      es_pendiente: Boolean(payload.es_pendiente),
      completada: payload.es_pendiente ? Boolean(payload.completada) : false,
    };
    const { data } = await httpClient.post(ENDPOINT, body);
    return normalizeNota(data);
  },

  async update(id, payload) {
    const body = {};
    if (payload.viaje !== undefined && payload.viaje !== '') {
      body.viaje = Number(payload.viaje);
    }
    if (payload.contenido !== undefined) {
      body.contenido = String(payload.contenido).trim();
    }
    if (payload.es_pendiente !== undefined) {
      body.es_pendiente = Boolean(payload.es_pendiente);
    }
    if (payload.completada !== undefined) {
      body.completada = Boolean(payload.completada);
    }

    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, body);
    return normalizeNota(data);
  },

  async toggleCompleted(id, completada) {
    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, {
      completada: Boolean(completada),
    });
    return normalizeNota(data);
  },

  async softDelete(id) {
    await httpClient.delete(`${ENDPOINT}${id}/`);
    return { id, id_nota: id, activo: false };
  },
};

export default notasService;