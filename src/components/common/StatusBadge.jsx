import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  Landmark,
  PartyPopper,
  Sparkles,
  Utensils,
  XCircle,
} from 'lucide-react';
import {
  GASTO_ESTADOS,
  SITIO_CULTURAL_TIPOS,
  VIAJE_ESTADOS,
} from '../../utils/constants';

const ICON_BY_VALUE = {
  planeado: CalendarClock,
  en_curso: Compass,
  finalizado: CheckCircle2,
  cancelado: XCircle,
  aprobado: CheckCircle2,
  pendiente: Clock,
  rechazado: XCircle,
  patrimonio: Landmark,
  fiesta: PartyPopper,
  gastronomia: Utensils,
  tradicion: Sparkles,
};

export default function StatusBadge({
  value,
  type = 'viaje',
  testId,
  className = '',
}) {
  const catalog =
    type === 'gasto'
      ? GASTO_ESTADOS
      : type === 'cultural'
        ? SITIO_CULTURAL_TIPOS
        : VIAJE_ESTADOS;

  const entry = catalog.find((item) => item.value === value) || {
    label: value,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  const Icon = ICON_BY_VALUE[value] || Compass;

  return (
    <span
      data-testid={testId || `status-badge-${value}`}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium ${entry.badgeClass} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{entry.label}</span>
    </span>
  );
}
