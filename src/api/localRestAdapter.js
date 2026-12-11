import { COVER_IMAGES, DEFAULT_USER_AVATAR } from '../utils/constants';

const STORAGE_KEYS = {
  USERS: 'travelmate_db_users',
  VIAJES: 'travelmate_db_viajes',
  DESTINOS: 'travelmate_db_destinos',
  ACTIVIDADES: 'travelmate_db_actividades',
  GASTOS: 'travelmate_db_gastos',
  SITIOS: 'travelmate_db_sitios_culturales',
  NOTAS: 'travelmate_db_notas',
  SEEDED: 'travelmate_db_seeded_v2',
};

const DEMO_USER_ID = 1;

const SEED_DATA = {
  users: [
    {
      id: DEMO_USER_ID,
      username: 'camila.vega',
      email: 'viajero@travelmate.app',
      nombre: 'Camila Vega',
      password: 'travelmate123',
      avatar: DEFAULT_USER_AVATAR,
    },
  ],
  viajes: [
    {
      id: 1,
      usuario: DEMO_USER_ID,
      nombre: 'Primavera en Kioto',
      fecha_inicio: '2026-11-25',
      fecha_fin: '2026-12-04',
      presupuesto: 3200,
      estado: 'en_curso',
      imagen: COVER_IMAGES[0],
      descripcion:
        'Recorrido cultural por templos, barrios históricos y gastronomía tradicional en Kioto y Nara.',
      activo: true,
    },
    {
      id: 2,
      usuario: DEMO_USER_ID,
      nombre: 'Costa Amalfitana',
      fecha_inicio: '2027-04-10',
      fecha_fin: '2027-04-18',
      presupuesto: 2800,
      estado: 'planeado',
      imagen: COVER_IMAGES[1],
      descripcion:
        'Ruta costera por Positano, Amalfi y Ravello con paseos en barco y gastronomía mediterránea.',
      activo: true,
    },
    {
      id: 3,
      usuario: DEMO_USER_ID,
      nombre: 'Travesía por los Andes',
      fecha_inicio: '2026-08-05',
      fecha_fin: '2026-08-14',
      presupuesto: 1950,
      estado: 'finalizado',
      imagen: COVER_IMAGES[2],
      descripcion:
        'Expedición de senderismo por lagunas glaciares y refugios de montaña en la cordillera.',
      activo: true,
    },
    {
      id: 4,
      usuario: DEMO_USER_ID,
      nombre: 'Escapada a Marrakech',
      fecha_inicio: '2026-10-01',
      fecha_fin: '2026-10-06',
      presupuesto: 1400,
      estado: 'cancelado',
      imagen: '',
      descripcion:
        'Viaje reprogramado para la próxima temporada por cambio de itinerario aéreo.',
      activo: true,
    },
  ],
  destinos: [
    {
      id: 1,
      usuario: DEMO_USER_ID,
      viaje: 1,
      nombre: 'Distrito de Higashiyama, Kioto',
      latitud: 34.9987,
      longitud: 135.781,
      activo: true,
    },
    {
      id: 2,
      usuario: DEMO_USER_ID,
      viaje: 1,
      nombre: 'Bosque de Bambú de Arashiyama',
      latitud: 35.0168,
      longitud: 135.6713,
      activo: true,
    },
    {
      id: 3,
      usuario: DEMO_USER_ID,
      viaje: 2,
      nombre: 'Positano Centro',
      latitud: 40.6281,
      longitud: 14.485,
      activo: true,
    },
    {
      id: 4,
      usuario: DEMO_USER_ID,
      viaje: 3,
      nombre: 'Laguna Esmeralda, Cordillera',
      latitud: -33.4489,
      longitud: -70.6693,
      activo: true,
    },
  ],
  actividades: [
    {
      id: 1,
      usuario: DEMO_USER_ID,
      viaje: 1,
      nombre: 'Visita al Templo Kiyomizu-dera al amanecer',
      descripcion:
        'Recorrido temprano por la terraza de madera y calles de Ninenzaka.',
      fecha: '2026-11-26',
      hora: '07:30',
      activo: true,
    },
    {
      id: 2,
      usuario: DEMO_USER_ID,
      viaje: 1,
      nombre: 'Ceremonia tradicional del té en Uji',
      descripcion: 'Taller guiado de preparación de matcha artesanal.',
      fecha: '2026-11-28',
      hora: '15:00',
      activo: true,
    },
    {
      id: 3,
      usuario: DEMO_USER_ID,
      viaje: 2,
      nombre: 'Navegación por la costa hacia Capri',
      descripcion:
        'Salida desde el muelle principal con parada en grutas marinas.',
      fecha: '2027-04-12',
      hora: '09:30',
      activo: true,
    },
    {
      id: 4,
      usuario: DEMO_USER_ID,
      viaje: 3,
      nombre: 'Ascenso al mirador glacial',
      descripcion: 'Caminata guiada de 12 km con equipo de montaña.',
      fecha: '2026-08-08',
      hora: '08:00',
      activo: true,
    },
  ],
  gastos: [
    {
      id: 1,
      usuario: DEMO_USER_ID,
      viaje: 1,
      descripcion: 'Vuelos ida y vuelta a Osaka/Kioto',
      categoria: 'transporte',
      monto: 1180,
      fecha: '2026-11-25',
      estado_aprobacion: 'aprobado',
      activo: true,
    },
    {
      id: 2,
      usuario: DEMO_USER_ID,
      viaje: 1,
      descripcion: 'Ryokan tradicional 6 noches',
      categoria: 'alojamiento',
      monto: 1090,
      fecha: '2026-11-25',
      estado_aprobacion: 'aprobado',
      activo: true,
    },
    {
      id: 3,
      usuario: DEMO_USER_ID,
      viaje: 1,
      descripcion: 'Pase ferroviario JR Kansai y traslados',
      categoria: 'transporte',
      monto: 210,
      fecha: '2026-11-26',
      estado_aprobacion: 'aprobado',
      activo: true,
    },
    {
      id: 4,
      usuario: DEMO_USER_ID,
      viaje: 1,
      descripcion: 'Mercado Nishiki y degustación local',
      categoria: 'alimentacion',
      monto: 260,
      fecha: '2026-11-27',
      estado_aprobacion: 'aprobado',
      activo: true,
    },
    {
      id: 5,
      usuario: DEMO_USER_ID,
      viaje: 1,
      descripcion: 'Cena Kaiseki privada en Gion (excede presupuesto)',
      categoria: 'alimentacion',
      monto: 520,
      fecha: '2026-11-29',
      estado_aprobacion: 'pendiente',
      activo: true,
    },
    {
      id: 6,
      usuario: DEMO_USER_ID,
      viaje: 2,
      descripcion: 'Reserva hotel boutique Positano',
      categoria: 'alojamiento',
      monto: 840,
      fecha: '2027-04-10',
      estado_aprobacion: 'aprobado',
      activo: true,
    },
    {
      id: 7,
      usuario: DEMO_USER_ID,
      viaje: 2,
      descripcion: 'Alquiler de embarcación compartida',
      categoria: 'actividades',
      monto: 280,
      fecha: '2027-04-12',
      estado_aprobacion: 'aprobado',
      activo: true,
    },
    {
      id: 8,
      usuario: DEMO_USER_ID,
      viaje: 3,
      descripcion: 'Alojamiento en refugio andino y guías',
      categoria: 'alojamiento',
      monto: 1450,
      fecha: '2026-08-06',
      estado_aprobacion: 'aprobado',
      activo: true,
    },
  ],
  sitios_culturales: [
    {
      id: 1,
      usuario: DEMO_USER_ID,
      viaje: 1,
      destino: 1,
      nombre: 'Santuario Fushimi Inari-taisha',
      descripcion: 'Miles de torii bermellones ascendiendo por el monte Inari.',
      tipo: 'patrimonio',
      activo: true,
    },
    {
      id: 2,
      usuario: DEMO_USER_ID,
      viaje: 1,
      destino: 1,
      nombre: 'Gastronomía de Mercado Nishiki',
      descripcion:
        'Pasaje histórico con más de cien puestos de cocina de Kioto.',
      tipo: 'gastronomia',
      activo: true,
    },
    {
      id: 3,
      usuario: DEMO_USER_ID,
      viaje: 2,
      destino: 3,
      nombre: 'Festa della Madonna Assunta',
      descripcion:
        'Celebración tradicional costera con música y fuegos sobre el mar.',
      tipo: 'fiesta',
      activo: true,
    },
    {
      id: 4,
      usuario: DEMO_USER_ID,
      viaje: 1,
      destino: 2,
      nombre: 'Ceremonia de té Chado',
      descripcion:
        'Práctica ceremonial enfocada en hospitalidad, calma y estética zen.',
      tipo: 'tradicion',
      activo: true,
    },
  ],
  notas: [
    {
      id: 1,
      usuario: DEMO_USER_ID,
      viaje: 1,
      titulo: 'Confirmar reserva de Pocket Wi-Fi en aeropuerto',
      contenido:
        'Recoger el dispositivo en la terminal internacional antes de abordar el tren Haruka.',
      es_pendiente: true,
      completada: false,
      activo: true,
    },
    {
      id: 2,
      usuario: DEMO_USER_ID,
      viaje: 1,
      titulo: 'Etiqueta en templos y ryokan',
      contenido:
        'Llevar calcetines limpios para ingresar a salas de tatami y respetar áreas sin fotografía.',
      es_pendiente: false,
      completada: false,
      activo: true,
    },
    {
      id: 3,
      usuario: DEMO_USER_ID,
      viaje: 2,
      titulo: 'Comprar boletos de ferry Salerno – Positano',
      contenido:
        'Verificar horarios de mañana con anticipación para temporada de primavera.',
      es_pendiente: true,
      completada: true,
      activo: true,
    },
  ],
};

function ensureSeeded() {
  if (localStorage.getItem(STORAGE_KEYS.SEEDED)) return;

  // Limpiar semilla anterior v1 si existía sin aislamiento por usuario
  const legacyUsers = localStorage.getItem(STORAGE_KEYS.USERS);
  if (!legacyUsers) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_DATA.users));
  }
  localStorage.setItem(STORAGE_KEYS.VIAJES, JSON.stringify(SEED_DATA.viajes));
  localStorage.setItem(
    STORAGE_KEYS.DESTINOS,
    JSON.stringify(SEED_DATA.destinos)
  );
  localStorage.setItem(
    STORAGE_KEYS.ACTIVIDADES,
    JSON.stringify(SEED_DATA.actividades)
  );
  localStorage.setItem(STORAGE_KEYS.GASTOS, JSON.stringify(SEED_DATA.gastos));
  localStorage.setItem(
    STORAGE_KEYS.SITIOS,
    JSON.stringify(SEED_DATA.sitios_culturales)
  );
  localStorage.setItem(STORAGE_KEYS.NOTAS, JSON.stringify(SEED_DATA.notas));
  localStorage.setItem(STORAGE_KEYS.SEEDED, '1');
}

function readCollection(key) {
  ensureSeeded();
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

function writeCollection(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function buildResponse(config, status, data) {
  return {
    data,
    status,
    statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
    headers: { 'content-type': 'application/json' },
    config,
  };
}

function rejectResponse(config, status, detail) {
  const error = new Error(detail);
  error.response = buildResponse(config, status, { detail, message: detail });
  return Promise.reject(error);
}

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

const RESOURCE_MAP = {
  viajes: STORAGE_KEYS.VIAJES,
  destinos: STORAGE_KEYS.DESTINOS,
  actividades: STORAGE_KEYS.ACTIVIDADES,
  gastos: STORAGE_KEYS.GASTOS,
  'sitios-culturales': STORAGE_KEYS.SITIOS,
  notas: STORAGE_KEYS.NOTAS,
};

function sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

function getAuthenticatedUser(config) {
  const authHeader =
    config.headers?.Authorization || config.headers?.authorization || '';
  const rawToken = String(authHeader).replace(/^Bearer\s+/i, '').trim();
  if (!rawToken) return null;

  try {
    const decoded = JSON.parse(atob(rawToken));
    const users = readCollection(STORAGE_KEYS.USERS);
    return users.find((u) => Number(u.id) === Number(decoded.sub)) || null;
  } catch {
    return null;
  }
}

function cloneDemoDataForUser(userId) {
  const viajes = readCollection(STORAGE_KEYS.VIAJES);
  const destinos = readCollection(STORAGE_KEYS.DESTINOS);
  const actividades = readCollection(STORAGE_KEYS.ACTIVIDADES);
  const gastos = readCollection(STORAGE_KEYS.GASTOS);
  const sitios = readCollection(STORAGE_KEYS.SITIOS);
  const notas = readCollection(STORAGE_KEYS.NOTAS);

  let nextViajeId =
    viajes.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
  const viajeIdMap = new Map();

  const clonedViajes = SEED_DATA.viajes.map((v) => {
    const newId = nextViajeId++;
    viajeIdMap.set(v.id, newId);
    return { ...v, id: newId, usuario: userId };
  });

  let nextDestinoId =
    destinos.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
  const destinoIdMap = new Map();
  const clonedDestinos = SEED_DATA.destinos.map((d) => {
    const newId = nextDestinoId++;
    destinoIdMap.set(d.id, newId);
    return {
      ...d,
      id: newId,
      usuario: userId,
      viaje: viajeIdMap.get(d.viaje),
    };
  });

  let nextActividadId =
    actividades.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
  const clonedActividades = SEED_DATA.actividades.map((a) => ({
    ...a,
    id: nextActividadId++,
    usuario: userId,
    viaje: viajeIdMap.get(a.viaje),
  }));

  let nextGastoId =
    gastos.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
  const clonedGastos = SEED_DATA.gastos.map((g) => ({
    ...g,
    id: nextGastoId++,
    usuario: userId,
    viaje: viajeIdMap.get(g.viaje),
  }));

  let nextSitioId =
    sitios.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
  const clonedSitios = SEED_DATA.sitios_culturales.map((s) => ({
    ...s,
    id: nextSitioId++,
    usuario: userId,
    viaje: viajeIdMap.get(s.viaje),
    destino: s.destino ? destinoIdMap.get(s.destino) || null : null,
  }));

  let nextNotaId =
    notas.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
  const clonedNotas = SEED_DATA.notas.map((n) => ({
    ...n,
    id: nextNotaId++,
    usuario: userId,
    viaje: viajeIdMap.get(n.viaje),
  }));

  writeCollection(STORAGE_KEYS.VIAJES, [...viajes, ...clonedViajes]);
  writeCollection(STORAGE_KEYS.DESTINOS, [...destinos, ...clonedDestinos]);
  writeCollection(STORAGE_KEYS.ACTIVIDADES, [
    ...actividades,
    ...clonedActividades,
  ]);
  writeCollection(STORAGE_KEYS.GASTOS, [...gastos, ...clonedGastos]);
  writeCollection(STORAGE_KEYS.SITIOS, [...sitios, ...clonedSitios]);
  writeCollection(STORAGE_KEYS.NOTAS, [...notas, ...clonedNotas]);

  return clonedViajes;
}

export async function localRestAdapter(config) {
  ensureSeeded();
  await new Promise((resolve) => setTimeout(resolve, 90));

  const method = (config.method || 'get').toLowerCase();
  const rawUrl = (config.url || '').replace(/^\/api/, '');
  const [pathOnly, queryStr] = rawUrl.split('?');
  const cleanPath = pathOnly.replace(/^\/+|\/+$/g, '');
  const segments = cleanPath.split('/').filter(Boolean);
  const body = parseBody(config.data);
  const params = new URLSearchParams(queryStr || '');
  if (config.params) {
    Object.entries(config.params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        params.set(k, String(v));
      }
    });
  }

  // Auth endpoints
  if (segments[0] === 'auth') {
    const action = segments[1];
    const users = readCollection(STORAGE_KEYS.USERS);

    if (action === 'login' && method === 'post') {
      const identifier = (
        body.email ||
        body.username ||
        body.identifier ||
        ''
      )
        .trim()
        .toLowerCase();
      const user = users.find(
        (u) =>
          (u.email.toLowerCase() === identifier ||
            u.username.toLowerCase() === identifier) &&
          u.password === body.password
      );
      if (!user) {
        return rejectResponse(
          config,
          401,
          'Credenciales incorrectas. Verifica tu usuario/correo y contraseña.'
        );
      }
      const token = btoa(
        JSON.stringify({
          sub: user.id,
          email: user.email,
          exp: Date.now() + 86400000,
        })
      );
      return buildResponse(config, 200, {
        access: token,
        token,
        user: sanitizeUser(user),
      });
    }

    if (action === 'register' && method === 'post') {
      const email = (body.email || '').trim().toLowerCase();
      const username = (body.username || '').trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        return rejectResponse(
          config,
          400,
          'Ya existe una cuenta registrada con este correo electrónico.'
        );
      }
      if (users.some((u) => u.username.toLowerCase() === username)) {
        return rejectResponse(
          config,
          400,
          'Este nombre de usuario ya está en uso.'
        );
      }
      const nextId =
        users.reduce((max, u) => Math.max(max, Number(u.id)), 0) + 1;
      const newUser = {
        id: nextId,
        nombre: body.nombre?.trim() || username,
        username: body.username.trim(),
        email: body.email.trim(),
        password: body.password,
        avatar: DEFAULT_USER_AVATAR,
      };
      writeCollection(STORAGE_KEYS.USERS, [...users, newUser]);
      const token = btoa(
        JSON.stringify({
          sub: newUser.id,
          email: newUser.email,
          exp: Date.now() + 86400000,
        })
      );
      return buildResponse(config, 201, {
        access: token,
        token,
        user: sanitizeUser(newUser),
      });
    }

    if (action === 'logout' && method === 'post') {
      return buildResponse(config, 200, { detail: 'Sesión cerrada.' });
    }

    if (action === 'me' && method === 'get') {
      const currentUser = getAuthenticatedUser(config);
      if (!currentUser) {
        return rejectResponse(config, 401, 'Token de autenticación requerido.');
      }
      return buildResponse(config, 200, sanitizeUser(currentUser));
    }
  }

  // Todos los recursos de dominio requieren sesión autenticada y están aislados por usuario
  const currentUser = getAuthenticatedUser(config);
  if (!currentUser) {
    return rejectResponse(
      config,
      401,
      'Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.'
    );
  }
  const currentUserId = Number(currentUser.id);

  // Acción explícita opcional para cargar datos de demostración bajo demanda
  if (
    segments[0] === 'viajes' &&
    segments[1] === 'cargar-demo' &&
    method === 'post'
  ) {
    const clonedViajes = cloneDemoDataForUser(currentUserId);
    return buildResponse(config, 201, clonedViajes);
  }

  // Resource endpoints
  const resource = segments[0];
  const storageKey = RESOURCE_MAP[resource];
  if (!storageKey) {
    return rejectResponse(config, 404, `Endpoint no encontrado: /${cleanPath}`);
  }

  const idParam = segments[1] ? Number(segments[1]) : null;
  let items = readCollection(storageKey);

  // POST /gastos/<id>/decision/ -> aprobar o rechazar un gasto pendiente (igual que el back)
  if (resource === 'gastos' && idParam && segments[2] === 'decision') {
    if (method !== 'post') {
      return rejectResponse(config, 405, 'Método no permitido.');
    }
    const index = items.findIndex(
      (item) =>
        Number(item.id) === idParam && Number(item.usuario) === currentUserId
    );
    if (index === -1) {
      return rejectResponse(config, 404, 'Gasto no encontrado.');
    }
    if (!['aprobado', 'rechazado'].includes(body.decision)) {
      return rejectResponse(
        config,
        400,
        'La decisión debe ser aprobado o rechazado.'
      );
    }
    if (items[index].estado_aprobacion !== 'pendiente') {
      return rejectResponse(
        config,
        400,
        'Solo se puede decidir sobre gastos pendientes.'
      );
    }
    items[index] = { ...items[index], estado_aprobacion: body.decision };
    writeCollection(storageKey, items);
    return buildResponse(config, 200, items[index]);
  }

  // GET list (aislado por usuario autenticado y solo registros activos)
  if (method === 'get' && !idParam) {
    let result = items.filter(
      (item) =>
        item.activo !== false && Number(item.usuario) === currentUserId
    );
    const viajeFilter = params.get('viaje');
    const estadoFilter = params.get('estado');
    const tipoFilter = params.get('tipo');
    const searchFilter = params.get('search');

    if (viajeFilter) {
      result = result.filter(
        (item) => Number(item.viaje) === Number(viajeFilter)
      );
    }
    if (estadoFilter && estadoFilter !== 'todos') {
      result = result.filter((item) => item.estado === estadoFilter);
    }
    if (tipoFilter && tipoFilter !== 'todos') {
      result = result.filter((item) => item.tipo === tipoFilter);
    }
    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      result = result.filter(
        (item) =>
          (item.nombre && item.nombre.toLowerCase().includes(q)) ||
          (item.descripcion && item.descripcion.toLowerCase().includes(q)) ||
          (item.titulo && item.titulo.toLowerCase().includes(q))
      );
    }
    return buildResponse(config, 200, result);
  }

  // GET detail (aislado por usuario autenticado)
  if (method === 'get' && idParam) {
    const found = items.find(
      (item) =>
        Number(item.id) === idParam &&
        item.activo !== false &&
        Number(item.usuario) === currentUserId
    );
    if (!found) {
      return rejectResponse(config, 404, 'Registro no encontrado.');
    }
    return buildResponse(config, 200, found);
  }

  // POST create
  if (method === 'post' && !idParam) {
    if (resource !== 'viajes' && body.viaje) {
      const viajes = readCollection(STORAGE_KEYS.VIAJES);
      const targetTrip = viajes.find(
        (v) =>
          Number(v.id) === Number(body.viaje) &&
          Number(v.usuario) === currentUserId &&
          v.activo !== false
      );
      if (!targetTrip) {
        return rejectResponse(
          config,
          404,
          'El viaje asociado no pertenece al usuario autenticado.'
        );
      }

      if (resource === 'actividades' || resource === 'gastos') {
        if (
          targetTrip.estado === 'finalizado' ||
          targetTrip.estado === 'cancelado'
        ) {
          return rejectResponse(
            config,
            400,
            `No se permiten nuevos registros cuando el viaje está ${targetTrip.estado}.`
          );
        }
        if (resource === 'actividades') {
          if (
            body.fecha < targetTrip.fecha_inicio ||
            body.fecha > targetTrip.fecha_fin
          ) {
            return rejectResponse(
              config,
              400,
              'La fecha de la actividad debe estar dentro del rango del viaje.'
            );
          }
        }
      }
    }

    const nextId =
      items.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
    const extraDefaults = { activo: true, usuario: currentUserId };

    if (resource === 'viajes' && !body.imagen) {
      extraDefaults.imagen = COVER_IMAGES[(nextId - 1) % COVER_IMAGES.length];
    }

    if (resource === 'gastos') {
      const viajes = readCollection(STORAGE_KEYS.VIAJES);
      const targetTrip = viajes.find(
        (v) =>
          Number(v.id) === Number(body.viaje) &&
          Number(v.usuario) === currentUserId
      );
      const approvedSum = items
        .filter(
          (g) =>
            g.activo !== false &&
            Number(g.usuario) === currentUserId &&
            Number(g.viaje) === Number(body.viaje) &&
            g.estado_aprobacion === 'aprobado'
        )
        .reduce((sum, g) => sum + Number(g.monto || 0), 0);

      const newTotal = approvedSum + Number(body.monto || 0);
      const exceedsBudget =
        targetTrip && newTotal > Number(targetTrip.presupuesto || 0);
      extraDefaults.estado_aprobacion =
        body.estado_aprobacion || (exceedsBudget ? 'pendiente' : 'aprobado');
    }

    const created = {
      ...body,
      ...extraDefaults,
      id: nextId,
    };
    writeCollection(storageKey, [...items, created]);
    return buildResponse(config, 201, created);
  }

  // PUT / PATCH update (incluye borrado lógico { activo: false } aislado por usuario)
  if ((method === 'patch' || method === 'put') && idParam) {
    const index = items.findIndex(
      (item) =>
        Number(item.id) === idParam && Number(item.usuario) === currentUserId
    );
    if (index === -1) {
      return rejectResponse(config, 404, 'Registro no encontrado.');
    }
    const updated = {
      ...items[index],
      ...body,
      id: idParam,
      usuario: currentUserId,
    };
    items[index] = updated;
    writeCollection(storageKey, items);
    return buildResponse(config, 200, updated);
  }

  // DELETE -> Borrado lógico aislado por usuario
  if (method === 'delete' && idParam) {
    const index = items.findIndex(
      (item) =>
        Number(item.id) === idParam && Number(item.usuario) === currentUserId
    );
    if (index === -1) {
      return rejectResponse(config, 404, 'Registro no encontrado.');
    }
    items[index] = { ...items[index], activo: false };
    writeCollection(storageKey, items);
    return buildResponse(config, 200, { id: idParam, activo: false });
  }

  return rejectResponse(config, 405, 'Método no permitido.');
}
