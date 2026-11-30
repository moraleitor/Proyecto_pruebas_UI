import { ArrowUpRight, Lightbulb, PiggyBank } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { formatCurrency } from '../../utils/formatters';
import ApproxCurrencyNote from './ApproxCurrencyNote';
import SafeImage from './SafeImage';
import StatusBadge from './StatusBadge';

export default function EconomicRecommendations({
  title = 'Ideas y destinos económicos',
  subtitle = 'Sugerencias curadas con presupuesto orientativo. No suman a tus métricas hasta que decidas guardarlas en tu plan.',
  items = [],
  mode = 'viaje', // 'viaje' | 'destino' | 'cultural'
  onUseRecommendation,
  disabled = false,
  testId = 'economic-recommendations',
}) {
  const { currency, isConverted } = useCurrency();

  return (
    <section
      data-testid={testId}
      aria-label={title}
      className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <PiggyBank
              className="h-5 w-5 text-indigo-600"
              aria-hidden="true"
            />
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              {title}
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {subtitle}
            {isConverted && mode !== 'cultural' && (
              <span className="ml-1 font-medium text-indigo-700">
                Mostrando conversión referencial aproximada a {currency}.
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <article
            key={item.id}
            data-testid={`recommendation-card-${item.id}`}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/40 transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <SafeImage
                src={item.imagen}
                alt={item.nombre}
                fallbackTitle={item.nombre}
                className="h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-indigo-200">
                    {item.region || item.ubicacion}
                  </p>
                  <p className="truncate text-sm font-bold leading-snug">
                    {mode === 'destino' ? item.destinoNombre : item.nombre}
                  </p>
                </div>
                {mode !== 'cultural' && item.presupuestoEstimado && (
                  <span className="shrink-0 rounded-lg bg-white/15 px-2 py-1 font-mono text-xs font-semibold tabular-nums backdrop-blur-xs">
                    ~{formatCurrency(item.presupuestoEstimado)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                {mode === 'cultural' ? (
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <StatusBadge value={item.tipo} type="cultural" />
                    <span className="text-xs font-medium text-emerald-700">
                      {item.costoEstimado}
                    </span>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {item.diasSugeridos} días sugeridos · {item.temporadaIdeal}
                    </p>
                    {item.presupuestoEstimado && (
                      <ApproxCurrencyNote
                        amountUsd={item.presupuestoEstimado}
                        testId={`rec-approx-${item.id}`}
                        className="mt-1"
                      />
                    )}
                  </div>
                )}

                {mode === 'destino' && (
                  <p className="mt-1.5 font-mono text-xs tabular-nums text-indigo-700">
                    Lat {item.latitud.toFixed(4)} · Lng {item.longitud.toFixed(4)}
                  </p>
                )}

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {item.descripcion}
                </p>

                <div className="mt-3 flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 p-2.5 text-xs text-indigo-950">
                  <Lightbulb
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{item.tipAhorro}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => onUseRecommendation(item)}
                data-testid={`use-recommendation-${item.id}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>Usar en formulario</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
