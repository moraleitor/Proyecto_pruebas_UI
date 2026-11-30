import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Edit3,
  Landmark,
  MapPin,
  StickyNote,
  Wallet,
  X,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import ApproxCurrencyNote from '../../components/common/ApproxCurrencyNote';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import MainLayout from '../../components/layout/MainLayout';
import actividadesService from '../../services/actividadesService';
import destinosService from '../../services/destinosService';
import gastosService from '../../services/gastosService';
import notasService from '../../services/notasService';
import sitiosCulturalesService from '../../services/sitiosCulturalesService';
import viajesService from '../../services/viajesService';
import { isViajeBloqueado } from '../../utils/constants';
import {
  calculateBudgetSummary,
  formatCurrency,
  formatDate,
  formatDateRange,
} from '../../utils/formatters';
import ViajeFormModal from './ViajeFormModal';

export default function ViajeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [viaje, setViaje] = useState(null);
  const [destinos, setDestinos] = useState([]);
  const [actividades, setActividades] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [sitios, setSitios] = useState([]);
  const [notas, setNotas] = useState([]);
  const [activeTab, setActiveTab] = useState('resumen');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [v, d, a, g, s, n] = await Promise.all([
        viajesService.getById(id),
        destinosService.list({ viaje: id }),
        actividadesService.list({ viaje: id }),
        gastosService.list({ viaje: id }),
        sitiosCulturalesService.list({ viaje: id }),
        notasService.list({ viaje: id }),
      ]);
      setViaje(v);
      setDestinos(d.filter((x) => x.activo !== false));
      setActividades(a.filter((x) => x.activo !== false));
      setGastos(g.filter((x) => x.activo !== false));
      setSitios(s.filter((x) => x.activo !== false));
      setNotas(n.filter((x) => x.activo !== false));
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No fue posible cargar el detalle del viaje.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const budgetSummary = useMemo(
    () => calculateBudgetSummary(viaje, gastos),
    [viaje, gastos]
  );

  const locked = viaje ? isViajeBloqueado(viaje.estado) : false;

  const handleSaveEdit = async (payload) => {
    setIsSaving(true);
    try {
      const updated = await viajesService.update(viaje.id, payload);
      setViaje(updated);
      setEditOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExpenseDecision = async (gastoId, nextState) => {
    try {
      const updated = await gastosService.updateApproval(gastoId, nextState);
      setGastos((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo actualizar el gasto.');
    }
  };

  return (
    <MainLayout
      title={viaje?.nombre || 'Detalle del viaje'}
      breadcrumb="Viajes · Detalle y Seguimiento"
      primaryAction={
        viaje && (
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            data-testid="detail-edit-viaje-button"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            <span>Editar viaje</span>
          </button>
        )
      }
    >
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => navigate('/viajes')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver a Mis Viajes</span>
        </button>

        {errorMsg && <AlertBanner variant="error" message={errorMsg} />}

        {isLoading ? (
          <TableRowsSkeleton rows={5} />
        ) : !viaje ? (
          <AlertBanner
            variant="error"
            title="Viaje no encontrado"
            message="El viaje solicitado no existe o fue archivado."
          />
        ) : (
          <>
            {/* Encabezado del viaje */}
            <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {viaje.imagen && (
                  <div className="h-56 lg:col-span-4 lg:h-auto">
                    <img
                      src={viaje.imagen}
                      alt={viaje.nombre}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div
                  className={`p-6 sm:p-8 ${
                    viaje.imagen ? 'lg:col-span-8' : 'lg:col-span-12'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="tabular-nums">
                        {formatDateRange(viaje.fecha_inicio, viaje.fecha_fin)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {budgetSummary.diasViaje} días
                      </span>
                    </div>
                    <StatusBadge value={viaje.estado} type="viaje" />
                  </div>

                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                    {viaje.nombre}
                  </h2>
                  {viaje.descripcion && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {viaje.descripcion}
                    </p>
                  )}

                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-500">Presupuesto</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900">
                        {formatCurrency(budgetSummary.presupuesto)}
                      </p>
                      <ApproxCurrencyNote
                        amountUsd={budgetSummary.presupuesto}
                        className="mt-0.5"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Ejecutado</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-indigo-700">
                        {formatCurrency(budgetSummary.totalEjecutado)}
                      </p>
                      <ApproxCurrencyNote
                        amountUsd={budgetSummary.totalEjecutado}
                        className="mt-0.5"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Consumo</p>
                      <p
                        className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                          budgetSummary.alertaPresupuesto
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                        }`}
                      >
                        {budgetSummary.porcentajeUsado.toFixed(1)} %
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Promedio diario</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900">
                        {formatCurrency(budgetSummary.promedioDiario)}
                      </p>
                      <ApproxCurrencyNote
                        amountUsd={budgetSummary.promedioDiario}
                        className="mt-0.5"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {locked && (
              <AlertBanner
                variant="warning"
                title={`Viaje ${viaje.estado}`}
                message="Por regla de negocio, no es posible registrar nuevas actividades o gastos en un viaje finalizado o cancelado."
              />
            )}

            {budgetSummary.alertaPresupuesto && (
              <AlertBanner
                variant={budgetSummary.presupuestoExcedido ? 'error' : 'warning'}
                title="Alerta de presupuesto (≥ 80 %)"
                message={`Este viaje ha ejecutado el ${budgetSummary.porcentajeUsado.toFixed(1)} % de su presupuesto planificado.`}
              />
            )}

            {/* Pestañas de secciones */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5">
              {[
                { id: 'resumen', label: 'Resumen general' },
                { id: 'destinos', label: `Destinos (${destinos.length})` },
                { id: 'actividades', label: `Actividades (${actividades.length})` },
                { id: 'gastos', label: `Gastos (${gastos.length})` },
                { id: 'cultura', label: `Sitios culturales (${sitios.length})` },
                { id: 'notas', label: `Notas (${notas.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'resumen' && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                <Link
                  to="/destinos"
                  className="rounded-3xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-200"
                >
                  <MapPin className="h-5 w-5 text-indigo-600" />
                  <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
                    {destinos.length}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Destinos con coordenadas
                  </p>
                </Link>
                <Link
                  to="/actividades"
                  className="rounded-3xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-200"
                >
                  <CalendarDays className="h-5 w-5 text-indigo-600" />
                  <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
                    {actividades.length}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Actividades en itinerario
                  </p>
                </Link>
                <Link
                  to="/sitios-culturales"
                  className="rounded-3xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-200"
                >
                  <Landmark className="h-5 w-5 text-indigo-600" />
                  <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
                    {sitios.length}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Sitios culturales
                  </p>
                </Link>
                <Link
                  to="/notas"
                  className="rounded-3xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-200"
                >
                  <StickyNote className="h-5 w-5 text-indigo-600" />
                  <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
                    {notas.length}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Notas y pendientes
                  </p>
                </Link>
              </div>
            )}

            {activeTab === 'destinos' && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    Destinos registrados
                  </h3>
                  <Link
                    to="/destinos"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Administrar destinos
                  </Link>
                </div>
                {destinos.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    No hay destinos registrados para este viaje.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {destinos.map((d) => (
                      <li
                        key={d.id}
                        className="flex items-center justify-between py-3 text-sm"
                      >
                        <span className="font-medium text-slate-900">
                          {d.nombre}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-slate-500">
                          {Number(d.latitud).toFixed(4)}, {Number(d.longitud).toFixed(4)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'actividades' && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    Itinerario de actividades
                  </h3>
                  <Link
                    to="/actividades"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Administrar actividades
                  </Link>
                </div>
                {actividades.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Sin actividades programadas todavía.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {actividades.map((a) => (
                      <li key={a.id} className="py-3">
                        <p className="font-mono text-xs text-indigo-700 tabular-nums">
                          {formatDate(a.fecha)} · {a.hora}
                        </p>
                        <p className="mt-0.5 font-medium text-slate-900">
                          {a.nombre}
                        </p>
                        {a.descripcion && (
                          <p className="mt-0.5 text-xs text-slate-600">
                            {a.descripcion}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'gastos' && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    Gastos del viaje
                  </h3>
                  <Link
                    to="/gastos"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    <Wallet className="h-3.5 w-3.5" />
                    <span>Ir a control de gastos</span>
                  </Link>
                </div>
                {gastos.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Sin gastos registrados en este viaje.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {gastos.map((g) => (
                      <li
                        key={g.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-slate-900">
                            {g.descripcion}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatDate(g.fecha)} · {g.categoria}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge value={g.estado_aprobacion} type="gasto" />
                          <div className="text-right">
                            <span className="font-mono font-semibold tabular-nums text-slate-900">
                              {formatCurrency(g.monto)}
                            </span>
                            <ApproxCurrencyNote
                              amountUsd={g.monto}
                              className="mt-0.5"
                            />
                          </div>
                          {g.estado_aprobacion === 'pendiente' && (
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleExpenseDecision(g.id, 'aprobado')
                                }
                                title="Aprobar"
                                className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleExpenseDecision(g.id, 'rechazado')
                                }
                                title="Rechazar"
                                className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'cultura' && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    Sitios culturales
                  </h3>
                  <Link
                    to="/sitios-culturales"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Administrar sitios
                  </Link>
                </div>
                {sitios.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Sin sitios culturales asociados.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {sitios.map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-slate-900">
                            {s.nombre}
                          </p>
                          <p className="text-xs text-slate-500">
                            {s.descripcion}
                          </p>
                        </div>
                        <StatusBadge value={s.tipo} type="cultural" />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'notas' && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    Notas y pendientes
                  </h3>
                  <Link
                    to="/notas"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Administrar notas
                  </Link>
                </div>
                {notas.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Sin notas registradas para este viaje.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {notas.map((n) => (
                      <li key={n.id} className="py-3 text-sm">
                        <p className="font-medium text-slate-900">{n.titulo}</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {n.contenido}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <ViajeFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleSaveEdit}
        initialData={viaje}
        isSaving={isSaving}
      />
    </MainLayout>
  );
}
