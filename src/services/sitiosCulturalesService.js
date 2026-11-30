import httpClient from '../api/httpClient';

const ENDPOINT = '/sitios_culturales/';

function normalizeSitio(item) {
  if (!item) return item;
  const sitioId = item.id_sitio_cultural ?? item.id_sitio ?? item.id;
  return {
    ...item,
    id: sitioId,
    id_sitio_cultural: sitioId,
  };
}

const sitiosCulturalesService = {
  async list(params = {}) {
    const { data } = await httpClient.get(ENDPOINT, { params });
    const list = Array.isArray(data) ? data : data?.results || [];
    return list.map(normalizeSitio);
  },

  async getById(id) {
    const { data } = await httpClient.get(`${ENDPOINT}${id}/`);
    return normalizeSitio(data);
  },

  async create(payload) {
    const body = {
      viaje: Number(payload.viaje),
      ...(payload.destino ? { destino: Number(payload.destino) } : {}),
      nombre: payload.nombre?.trim(),
      descripcion: payload.descripcion?.trim() || '',
      tipo: payload.tipo,
    };
    const { data } = await httpClient.post(ENDPOINT, body);
    return normalizeSitio(data);
  },

  async update(id, payload) {
    const body = { ...payload };
    if (body.viaje !== undefined) body.viaje = Number(body.viaje);
    if (body.destino !== undefined && body.destino !== '') {
      body.destino = Number(body.destino);
    } else if (body.destino === '') {
      body.destino = null;
    }
    delete body.id;
    delete body.id_sitio_cultural;
    delete body.activo;

    const { data } = await httpClient.patch(`${ENDPOINT}${id}/`, body);
    return normalizeSitio(data);
  },

  async softDelete(id) {
    await httpClient.delete(`${ENDPOINT}${id}/`);
    return { id, id_sitio_cultural: id, activo: false };
  },
};

export default sitiosCulturalesService;