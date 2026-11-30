import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';

const VARIANTS = {
  error: {
    container: 'bg-rose-50 border-rose-200 text-rose-900',
    iconColor: 'text-rose-600',
    Icon: AlertCircle,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-950',
    iconColor: 'text-amber-600',
    Icon: AlertTriangle,
  },
  success: {
    container: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    iconColor: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  info: {
    container: 'bg-indigo-50 border-indigo-200 text-indigo-950',
    iconColor: 'text-indigo-600',
    Icon: Info,
  },
};

export default function AlertBanner({
  variant = 'error',
  title,
  message,
  onDismiss,
  testId = 'alert-banner',
  className = '',
  children,
}) {
  const style = VARIANTS[variant] || VARIANTS.error;
  const Icon = style.Icon;

  return (
    <div
      role="alert"
      data-testid={testId}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm transition-colors ${style.container} ${className}`}
    >
      <Icon
        className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold leading-5">{title}</p>}
        {message && (
          <p className={title ? 'mt-1 text-sm opacity-90' : 'text-sm leading-5'}>
            {message}
          </p>
        )}
        {children}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar alerta"
          className="rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
