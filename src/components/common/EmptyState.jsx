export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionTestId,
  secondaryActionLabel,
  onSecondaryAction,
  secondaryTestId,
  isSecondaryLoading = false,
  testId = 'empty-state',
}) {
  return (
    <div
      data-testid={testId}
      className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-indigo-200/80 bg-white px-6 py-14 text-center shadow-xs"
    >
      {Icon && (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-600 ring-1 ring-indigo-100">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-lg font-semibold tracking-tight text-slate-900">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      )}
      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              data-testid={actionTestId || `${testId}-action`}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {actionLabel}
            </button>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              disabled={isSecondaryLoading}
              data-testid={secondaryTestId || `${testId}-secondary-action`}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
            >
              {isSecondaryLoading ? 'Cargando ejemplo...' : secondaryActionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
