import {
  BUDGET_EXCEEDED_THRESHOLD,
  BUDGET_WARNING_THRESHOLD,
  GASTO_CATEGORIAS,
} from './constants';

export const APPROX_RATES_FROM_USD = {
  USD: 1,
  COP: 4200,
  EUR: 0.92,
  MXN: 20.1,
  GBP: 0.79,
  JPY: 154,
};

export const SUPPORTED_CURRENCIES = [
  { code: 'USD', label: 'USD — Dólar estadounidense', locale: 'es-ES', decimals: 2 },
  { code: 'COP', label: 'COP — Peso colombiano', locale: 'es-CO', decimals: 0 },
  { code: 'EUR', label: 'EUR — Euro', locale: 'es-ES', decimals: 2 },
  { code: 'MXN', label: 'MXN — Peso mexicano', locale: 'es-MX', decimals: 2 },
  { code: 'GBP', label: 'GBP — Libra esterlina', locale: 'en-GB', decimals: 2 },
  { code: 'JPY', label: 'JPY — Yen japonés', locale: 'ja-JP', decimals: 0 },
];

export const convertirMonedaAproximada = (
  montoUsd,
  targetCurrency = 'USD',
  rates = APPROX_RATES_FROM_USD
) => {
  const numericAmount = Number(montoUsd || 0);
  const rate = rates[targetCurrency] ?? 1;
  return numericAmount * rate;
};

export const formatearMoneda = (amount, currency = 'USD') => {
  const num = Number(amount || 0);
  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === currency) || {
    code: currency,
    locale: 'es-ES',
    decimals: 2,
  };
  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(num);
};

export const formatearEquivalenteAproximado = (
  montoUsd,
  targetCurrency = 'USD'
) => {
  if (!targetCurrency || targetCurrency === 'USD') return null;
  const converted = convertirMonedaAproximada(montoUsd, targetCurrency);
  return `≈ ${formatearMoneda(converted, targetCurrency)} ${targetCurrency} aprox.`;
};

export const formatCurrency = (amount, currency = 'USD') =>
  formatearMoneda(amount, currency);

export const formatDate = (isoDate) => {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const formatDateRange = (startIso, endIso) => {
  if (!startIso && !endIso) return 'Sin fechas';
  return `${formatDate(startIso)} – ${formatDate(endIso)}`;
};

export const getDaysBetween = (startIso, endIso) => {
  if (!startIso || !endIso) return 1;
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  const diffMs = end.getTime() - start.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return days > 0 ? days : 1;
};

export const calculateBudgetSummary = (viaje, gastos = []) => {
  const presupuesto = Number(viaje?.presupuesto || 0);
  const activeExpenses = gastos.filter(
    (g) => g.activo !== false && (!viaje || Number(g.viaje) === Number(viaje.id))
  );

  const aprobados = activeExpenses.filter(
    (g) => g.estado_aprobacion === 'aprobado'
  );
  const pendientes = activeExpenses.filter(
    (g) => g.estado_aprobacion === 'pendiente'
  );
  const rechazados = activeExpenses.filter(
    (g) => g.estado_aprobacion === 'rechazado'
  );

  const totalEjecutado = aprobados.reduce(
    (sum, item) => sum + Number(item.monto || 0),
    0
  );
  const totalPendiente = pendientes.reduce(
    (sum, item) => sum + Number(item.monto || 0),
    0
  );
  const totalRechazado = rechazados.reduce(
    (sum, item) => sum + Number(item.monto || 0),
    0
  );

  const porcentajeUsado =
    presupuesto > 0 ? (totalEjecutado / presupuesto) * 100 : 0;
  const porcentajeVisual = Math.min(porcentajeUsado, 100);
  const restante = presupuesto - totalEjecutado;

  const diasViaje = viaje
    ? getDaysBetween(viaje.fecha_inicio, viaje.fecha_fin)
    : 1;
  const promedioDiario = totalEjecutado / diasViaje;

  const desgloseCategorias = GASTO_CATEGORIAS.map((cat) => {
    const subtotal = aprobados
      .filter((g) => g.categoria === cat.value)
      .reduce((acc, g) => acc + Number(g.monto || 0), 0);
    return {
      ...cat,
      total: subtotal,
      porcentaje: totalEjecutado > 0 ? (subtotal / totalEjecutado) * 100 : 0,
    };
  }).filter((item) => item.total > 0);

  const alertaPresupuesto = porcentajeUsado >= BUDGET_WARNING_THRESHOLD;
  const presupuestoExcedido = porcentajeUsado > BUDGET_EXCEEDED_THRESHOLD;

  return {
    presupuesto,
    totalEjecutado,
    totalPendiente,
    totalRechazado,
    porcentajeUsado,
    porcentajeVisual,
    restante,
    diasViaje,
    promedioDiario,
    alertaPresupuesto,
    presupuestoExcedido,
    cantidadAprobados: aprobados.length,
    cantidadPendientes: pendientes.length,
    desgloseCategorias,
  };
};
