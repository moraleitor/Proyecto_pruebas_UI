export const VIAJE_ESTADOS = [
  {
    value: 'planeado',
    label: 'Planeado',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    barClass: 'bg-indigo-600',
  },
  {
    value: 'en_curso',
    label: 'En curso',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-600',
  },
  {
    value: 'finalizado',
    label: 'Finalizado',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    barClass: 'bg-slate-500',
  },
  {
    value: 'cancelado',
    label: 'Cancelado',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-600',
  },
];

export const ESTADOS_VIAJE_BLOQUEADOS = ['finalizado', 'cancelado'];

export const isViajeBloqueado = (estado) =>
  ESTADOS_VIAJE_BLOQUEADOS.includes(estado);

export const GASTO_ESTADOS = [
  {
    value: 'aprobado',
    label: 'Aprobado',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    value: 'pendiente',
    label: 'Pendiente',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    value: 'rechazado',
    label: 'Rechazado',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
];

export const GASTO_CATEGORIAS = [
  { value: 'alojamiento', label: 'Alojamiento' },
  { value: 'transporte', label: 'Transporte' },
  { value: 'alimentacion', label: 'Alimentación' },
  { value: 'actividades', label: 'Actividades' },
  { value: 'compras', label: 'Compras' },
  { value: 'otros', label: 'Otros' },
];

export const SITIO_CULTURAL_TIPOS = [
  {
    value: 'patrimonio',
    label: 'Patrimonio',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    value: 'fiesta',
    label: 'Fiesta',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  {
    value: 'gastronomia',
    label: 'Gastronomía',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    value: 'tradicion',
    label: 'Tradición',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

export const BUDGET_WARNING_THRESHOLD = 80;
export const BUDGET_EXCEEDED_THRESHOLD = 100;

export const COVER_IMAGES = [
  '/src/assets/images/travel_hero_kyoto_1795931232744.jpg',
  '/src/assets/images/travel_amalfi_coast_1795931233228.jpg',
  '/src/assets/images/travel_andes_patagonia_1795931233838.jpg',
];

export const DEFAULT_USER_AVATAR =
  '/src/assets/images/avatar_traveler_1795931233843.jpg';
