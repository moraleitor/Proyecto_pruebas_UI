export const RECOMENDACIONES_ECONOMICAS = [
  {
    id: 'rec-oaxaca',
    nombre: 'Oaxaca Cultural y Gastronómica',
    destinoNombre: 'Centro Histórico de Oaxaca',
    region: 'México',
    diasSugeridos: 5,
    presupuestoEstimado: 780,
    temporadaIdeal: 'Abril – Junio (temporada media)',
    latitud: 17.0732,
    longitud: -96.7266,
    tipAhorro:
      'Desayuna y almuerza en mercados tradicionales por menos de 6 US$ y recorre a pie el andador turístico gratuito.',
    descripcion:
      'Arquitectura colonial, talleres artesanales y cocina tradicional accesible sin depender de transporte costoso.',
    imagen: '/src/assets/images/travel_oaxaca_plaza_1795932149698.jpg',
  },
  {
    id: 'rec-lisboa',
    nombre: 'Lisboa y Tranvías Históricos',
    destinoNombre: 'Alfama y Baixa, Lisboa',
    region: 'Portugal',
    diasSugeridos: 6,
    presupuestoEstimado: 950,
    temporadaIdeal: 'Marzo – Mayo / Octubre',
    latitud: 38.7223,
    longitud: -9.1393,
    tipAhorro:
      'Usa la tarjeta de transporte urbano diaria y visita miradores gratuitos como Santa Luzia, Graça y São Pedro de Alcântara.',
    descripcion:
      'Colinas llenas de azulejos, rutas en tranvía clásico y gastronomía local en tascas familiares de barrio.',
    imagen: '/src/assets/images/travel_lisbon_tram_1795932150994.jpg',
  },
  {
    id: 'rec-chiang-mai',
    nombre: 'Chiang Mai y Templos del Norte',
    destinoNombre: 'Ciudad Amurallada, Chiang Mai',
    region: 'Tailandia',
    diasSugeridos: 7,
    presupuestoEstimado: 690,
    temporadaIdeal: 'Mayo – Septiembre (temporada baja)',
    latitud: 18.7883,
    longitud: 98.9853,
    tipAhorro:
      'Alojamiento económico dentro de la muralla antigua y cenas variadas en mercados nocturnos desde 3 US$.',
    descripcion:
      'Templos históricos con acceso libre o simbólico, rutas en bicicleta y gastronomía callejera reconocida.',
    imagen: '/src/assets/images/travel_chiang_mai_1795932150563.jpg',
  },
  {
    id: 'rec-andes',
    nombre: 'Ruta Andina en Temporada Media',
    destinoNombre: 'Valle y Lagunas de la Cordillera',
    region: 'Sudamérica',
    diasSugeridos: 5,
    presupuestoEstimado: 840,
    temporadaIdeal: 'Abril / Octubre – Noviembre',
    latitud: -33.4489,
    longitud: -70.6693,
    tipAhorro:
      'Viajar en meses de transición reduce tarifas de refugios hasta un 35 % y permite reservar buses anticipados.',
    descripcion:
      'Senderos autoguiados de montaña, lagunas glaciares y hospedaje compartido en refugios rurales.',
    imagen: '/src/assets/images/travel_andes_patagonia_1795931233838.jpg',
  },
];

export const SUGERENCIAS_CULTURALES = [
  {
    id: 'cult-mercado-oaxaca',
    nombre: 'Mercado Tradicional 20 de Noviembre',
    tipo: 'gastronomia',
    ubicacion: 'Oaxaca, México',
    costoEstimado: 'Entrada libre · Comida 4–7 US$',
    tipAhorro:
      'Visita antes de las 13:00 para encontrar menús completos del día con precios locales.',
    descripcion:
      'Recinto histórico reconocido por sus pasillos gastronómicos, pan tradicional y cocina regional auténtica.',
    imagen: '/src/assets/images/travel_oaxaca_plaza_1795932149698.jpg',
  },
  {
    id: 'cult-alfama-lisboa',
    nombre: 'Barrio de Alfama y Ruta del Tranvía 28',
    tipo: 'patrimonio',
    ubicacion: 'Lisboa, Portugal',
    costoEstimado: 'Pase diario de transporte ~7 US$',
    tipAhorro:
      'Camina el descenso desde el Castillo hasta el río Tajo para evitar filas y disfrutar miradores gratuitos.',
    descripcion:
      'Trazado medieval preservado, casas de fado y fachadas de azulejos históricos.',
    imagen: '/src/assets/images/travel_lisbon_tram_1795932150994.jpg',
  },
  {
    id: 'cult-faroles-chiang-mai',
    nombre: 'Templos Iluminados y Paseo Nocturno',
    tipo: 'fiesta',
    ubicacion: 'Chiang Mai, Tailandia',
    costoEstimado: 'Acceso gratuito o donativo ~1,50 US$',
    tipAhorro:
      'Los domingos por la tarde la calle Ratchadamnoen cierra al tráfico con música y artesanía sin costo de entrada.',
    descripcion:
      'Patios antiguos iluminados con faroles tradicionales y celebraciones comunitarias al aire libre.',
    imagen: '/src/assets/images/travel_chiang_mai_1795932150563.jpg',
  },
  {
    id: 'cult-chado-kioto',
    nombre: 'Ceremonia de Té Chado en Jardines Públicos',
    tipo: 'tradicion',
    ubicacion: 'Kioto / Uji, Japón',
    costoEstimado: 'Degustación comunitaria 6–10 US$',
    tipAhorro:
      'Las casas municipales de té en Uji ofrecen sesiones culturales auténticas por una fracción del precio turístico.',
    descripcion:
      'Tradición enfocada en la hospitalidad, preparación artesanal de matcha y contemplación tranquila.',
    imagen: '/src/assets/images/travel_hero_kyoto_1795931232744.jpg',
  },
];

export const getSuggestedDateRange = (days = 5) => {
  const start = new Date();
  start.setDate(start.getDate() + 30);
  const end = new Date(start);
  end.setDate(start.getDate() + Math.max(1, days - 1));
  return {
    fecha_inicio: start.toISOString().slice(0, 10),
    fecha_fin: end.toISOString().slice(0, 10),
  };
};
