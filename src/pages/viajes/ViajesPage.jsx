import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Edit3,
  Plane,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { isRemoteApiConfigured } from '../../api/httpClient';
import AlertBanner from '../../components/common/AlertBanner';
import ApproxCurrencyNote from '../../components/common/ApproxCurrencyNote';
import ConfirmModal from '../../components/common/ConfirmModal';
import EconomicRecommendations from '../../components/common/EconomicRecommendations';
import EmptyState from '../../components/common/EmptyState';
import { TripCardsSkeleton } from '../../components/common/LoadingSkeleton';
import SafeImage from '../../components/common/SafeImage';
import StatusBadge from '../../components/common/StatusBadge';
import MainLayout from '../../components/layout/MainLayout';
import { useAuth } from '../../context/AuthContext';
import gastosService from '../../services/gastosService';
import viajesService from '../../services/viajesService';
import { VIAJE_ESTADOS } from '../../utils/constants';
import {
  calculateBudgetSummary,
  formatCurrency,
  formatDateRange,
  getDaysBetween,
} from '../../utils/formatters';
import {
  getSuggestedDateRange,
  RECOMENDACIONES_ECONOMICAS,
} from '../../utils/recommendations';
import ViajeFormModal from './ViajeFormModal';

export default function ViajesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [viajes, setViajes] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [statusFilter, setStatusFilter] = useState('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingViaje, setEditingViaje] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deletingViaje, setDeletingViaje] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [viajesList, gastosList] = await Promise.all([
        viajesService.list(),
        gastosService.list(),
      ]);
      setViajes(viajesList.filter((v) => v.activo !== false));
      setGastos(gastosList.filter((g) => g.activo !== false));
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No fue posible cargar la lista de viajes.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, user?.id]);

  const enrichedViajes = useMemo(() => {
    return viajes.map((viaje) => ({
      ...viaje,
      budgetSummary: calculateBudgetSummary(viaje, gastos),
      dias: getDaysBetween(viaje.fecha_inicio, viaje.fecha_fin),
    }));
  }, [viajes, gastos]);

  const filteredViajes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedViajes.filter((viaje) => {
      const matchesStatus =
        statusFilter === 'todos' || viaje.estado === statusFilter;
      const matchesSearch =
        !q ||
        viaje.nombre.toLowerCase().includes(q) ||
        (viaje.descripcion || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [enrichedViajes, statusFilter, searchQuery]);

  const globalSummary = useMemo(() => {
    const totalPresupuesto = enrichedViajes.reduce(
      (sum, v) => sum + Number(v.presupuesto || 0),
      0
    );
    const totalEjecutado = enrichedViajes.reduce(
      (sum, v) => sum + v.budgetSummary.totalEjecutado,
      0
    );
    const enCursoCount = enrichedViajes.filter(
      (v) => v.estado === 'en_curso'
    ).length;
    const tripsAtRisk = enrichedViajes.filter(
      (v) =>
        v.budgetSummary.alertaPresupuesto &&
        v.estado !== 'cancelado'
    );
    const porcentajeGlobal =
      totalPresupuesto > 0 ? (totalEjecutado / totalPresupuesto) * 100 : 0;

    return {
      totalViajes: enrichedViajes.length,
      enCursoCount,
      totalPresupuesto,
      totalEjecutado,
      porcentajeGlobal,
      tripsAtRisk,
    };
  }, [enrichedViajes]);

  const handleOpenCreate = () => {
    setEditingViaje(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (viaje) => {
    setEditingViaje(viaje);
    setFormOpen(true);
  };

  const handleSaveViaje = async (payload) => {
    setIsSaving(true);
    try {
      if (editingViaje?.id) {
        const updated = await viajesService.update(editingViaje.id, payload);
        setViajes((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await viajesService.create(payload);
        setViajes((prev) => [created, ...prev]);
      }
      setFormOpen(false);
      setEditingViaje(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmSoftDelete = async () => {
    if (!deletingViaje) return;
    setIsDeleting(true);
    try {
      await viajesService.softDelete(deletingViaje.id);
      setViajes((prev) => prev.filter((item) => item.id !== deletingViaje.id));
      setDeletingViaje(null);
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No fue posible archivar el viaje seleccionado.'
      );
      setDeletingViaje(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLoadDemoData = async () => {
    setIsLoadingDemo(true);
    setErrorMsg('');
    try {
      await viajesService.loadDemoData();
      await loadData();
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No fue posible cargar los datos de demostración.'
      );
    } finally {
      setIsLoadingDemo(false);
    }
  };

  const handleUseRecommendation = (rec) => {
    const dates = getSuggestedDateRange(rec.diasSugeridos);
    setEditingViaje({
      nombre: rec.nombre,
      fecha_inicio: dates.fecha_inicio,
      fecha_fin: dates.fecha_fin,
      presupuesto: rec.presupuestoEstimado,
      estado: 'planeado',
      descripcion: `${rec.descripcion} Tip de ahorro: ${rec.tipAhorro}`,
      imagen: rec.imagen,
    });
    setFormOpen(true);
  };

  return (
    <MainLayout
      title="Mis Viajes"
      breadcrumb="Panel principal · Viajes y Presupuestos"
      primaryAction={
        <button
          type="button"
          onClick={handleOpenCreate}
          data-testid="create-viaje-button"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Nuevo viaje</span>
        </button>
      }
    >
      <div className="space-y-6">
        {errorMsg && (
          <AlertBanner
            variant="error"
            title="Error de carga"
            message={errorMsg}
            onDismiss={() => setErrorMsg('')}
            testId="viajes-error-alert"
          />
        )}

        {/* Alerta destacada de consumo >= 80 % */}
        {globalSummary.tripsAtRisk.length > 0 && (
          <AlertBanner
            variant="warning"
            title="Alerta de consumo de presupuesto (≥ 80 %)"
            testId="budget-threshold-alert"
            message={
              globalSummary.tripsAtRisk.length === 1
                ? `El viaje "${globalSummary.tripsAtRisk[0].nombre}" ha ejecutado el ${globalSummary.tripsAtRisk[0].budgetSummary.porcentajeUsado.toFixed(1)} % de su presupuesto aprobado.`
                : `${globalSummary.tripsAtRisk.length} viajes superan el 80 % de su presupuesto planificado: ${globalSummary.tripsAtRisk.map((t) => `${t.nombre} (${t.budgetSummary.porcentajeUsado.toFixed(0)} %)`).join(', ')}.`
            }
          />
        )}

        {/* Resumen general de viajes y presupuesto */}
        <section
          aria-label="Resumen de presupuesto de viajes"
          data-testid="viajes-budget-summary"
          className="grid grid-cols-1 divide-y divide-slate-100 rounded-3xl border border-slate-200/90 bg-white shadow-xs sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        >
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Viajes activos</p>
            <p
              data-testid="summary-total-viajes"
              className="mt-2 text-2xl font-bold tabular-nums text-slate-900"
            >
              {globalSummary.totalViajes}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {globalSummary.enCursoCount} en curso actualmente
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">
              Presupuesto planificado
            </p>
            <p
              data-testid="summary-total-presupuesto"
              className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900"
            >
              {formatCurrency(globalSummary.totalPresupuesto)}
            </p>
            <ApproxCurrencyNote
              amountUsd={globalSummary.totalPresupuesto}
              testId="summary-total-presupuesto-approx"
              className="mt-1"
            />
            <p className="mt-1 text-xs text-slate-500">
              Suma de viajes activos
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">
              Total ejecutado (aprobado)
            </p>
            <p
              data-testid="summary-total-ejecutado"
              className="mt-2 font-mono text-2xl font-bold tabular-nums text-indigo-700"
            >
              {formatCurrency(globalSummary.totalEjecutado)}
            </p>
            <ApproxCurrencyNote
              amountUsd={globalSummary.totalEjecutado}
              testId="summary-total-ejecutado-approx"
              className="mt-1"
            />
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {globalSummary.porcentajeGlobal.toFixed(1)} % del presupuesto global
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">
              Viajes en alerta (≥ 80 %)
            </p>
            <p
              data-testid="summary-trips-alert"
              className={`mt-2 text-2xl font-bold tabular-nums ${
                globalSummary.tripsAtRisk.length > 0
                  ? 'text-amber-600'
                  : 'text-emerald-600'
              }`}
            >
              {globalSummary.tripsAtRisk.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {globalSummary.tripsAtRisk.length > 0
                ? 'Requieren revisión de gastos'
                : 'Presupuestos bajo control'}
            </p>
          </div>
        </section>

        {/* Barra de filtros por estado y búsqueda */}
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/90 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filtrar viajes por estado"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-slate-100/80 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'todos'}
              onClick={() => setStatusFilter('todos')}
              data-testid="filter-estado-todos"
              className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                statusFilter === 'todos'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos ({enrichedViajes.length})
            </button>
            {VIAJE_ESTADOS.map((estado) => {
              const count = enrichedViajes.filter(
                (v) => v.estado === estado.value
              ).length;
              const active = statusFilter === estado.value;
              return (
                <button
                  key={estado.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(estado.value)}
                  data-testid={`filter-estado-${estado.value}`}
                  className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {estado.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre o descripción..."
              data-testid="search-viajes-input"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {/* Listado de viajes */}
        {isLoading ? (
          <TripCardsSkeleton count={3} />
        ) : enrichedViajes.length === 0 ? (
          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-r from-indigo-700 via-violet-700 to-indigo-900 text-white shadow-sm">
              <SafeImage
                src="/src/assets/images/travel_hero_kyoto_1795931232744.jpg"
                alt="Inspiración de rutas TravelMate"
                className="absolute inset-0 h-full w-full object-cover opacity-30"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-indigo-950/85 via-indigo-900/65 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
                <div className="max-w-xl">
                  <p className="text-xs font-semibold text-indigo-200">
                    Tu espacio de planificación personal
                  </p>
                  <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl text-balance">
                    Diseña tu próximo itinerario con presupuesto bajo control
                  </h2>
                  <p className="mt-1.5 text-sm text-indigo-100">
                    Crea un viaje desde cero o elige una de nuestras rutas económicas sugeridas abajo para pre-llenar tu formulario.
                  </p>
                </div>
              </div>
            </div>

            <EmptyState
              icon={Plane}
              title="Aún no tienes viajes registrados"
              description="Comienza creando tu primer viaje para organizar destinos, actividades, sitios culturales y llevar el control de tu presupuesto."
              actionLabel="+ Crear mi primer viaje"
              onAction={handleOpenCreate}
              actionTestId="btn-crear-primer-viaje"
              secondaryActionLabel={
                !isRemoteApiConfigured
                  ? 'Cargar datos de demostración'
                  : undefined
              }
              onSecondaryAction={
                !isRemoteApiConfigured ? handleLoadDemoData : undefined
              }
              secondaryTestId="btn-cargar-demo"
              isSecondaryLoading={isLoadingDemo}
              testId="empty-viajes"
            />
          </div>
        ) : filteredViajes.length === 0 ? (
          <EmptyState
            icon={Plane}
            title="No hay viajes que coincidan con el filtro"
            description="Prueba seleccionando otro estado o limpiando la búsqueda actual."
            actionLabel="Restablecer filtros"
            onAction={() => {
              setStatusFilter('todos');
              setSearchQuery('');
            }}
            testId="viajes-filter-empty-state"
          />
        ) : (
          <div
            data-testid="viajes-grid"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            {filteredViajes.map((viaje) => {
              const { budgetSummary } = viaje;
              const barColor = budgetSummary.presupuestoExcedido
                ? 'bg-rose-600'
                : budgetSummary.alertaPresupuesto
                  ? 'bg-amber-500'
                  : 'bg-emerald-500';

              const percentageTextColor = budgetSummary.presupuestoExcedido
                ? 'text-rose-700'
                : budgetSummary.alertaPresupuesto
                  ? 'text-amber-700'
                  : 'text-emerald-700';

              return (
                <article
                  key={viaje.id}
                  data-testid={`viaje-card-${viaje.id}`}
                  className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs transition-shadow hover:shadow-md"
                >
                  {/* Imagen de portada o fallback elegante */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-indigo-100 via-violet-50 to-slate-100">
                    <SafeImage
                      src={viaje.imagen}
                      alt={viaje.nombre}
                      fallbackIcon={Compass}
                      fallbackTitle={viaje.nombre}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute right-3 top-3">
                      <StatusBadge value={viaje.estado} type="viaje" />
                    </div>
                  </div>

                  {/* Cuerpo de tarjeta */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="tabular-nums">
                        {formatDateRange(viaje.fecha_inicio, viaje.fecha_fin)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {viaje.dias} {viaje.dias === 1 ? 'día' : 'días'}
                      </span>
                    </div>

                    <h2 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900">
                      {viaje.nombre}
                    </h2>

                    {viaje.descripcion && (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                        {viaje.descripcion}
                      </p>
                    )}

                    {/* Bloque de presupuesto */}
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-600">
                          Presupuesto ejecutado
                        </span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${percentageTextColor}`}
                        >
                          {budgetSummary.porcentajeUsado.toFixed(1)} %
                        </span>
                      </div>

                      <div
                        className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-valuenow={Math.round(budgetSummary.porcentajeUsado)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${budgetSummary.porcentajeVisual}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
                        <span className="font-mono font-semibold text-slate-900">
                          {formatCurrency(budgetSummary.totalEjecutado)}
                        </span>
                        <span className="font-mono text-slate-500">
                          de {formatCurrency(budgetSummary.presupuesto)}
                        </span>
                      </div>

                      <ApproxCurrencyNote
                        amountUsd={budgetSummary.presupuesto}
                        testId={`viaje-budget-approx-${viaje.id}`}
                        className="mt-1"
                      />

                      {budgetSummary.alertaPresupuesto &&
                        viaje.estado !== 'cancelado' && (
                          <p
                            data-testid={`viaje-budget-warning-${viaje.id}`}
                            className={`mt-2.5 flex items-center gap-1.5 text-xs font-medium ${
                              budgetSummary.presupuestoExcedido
                                ? 'text-rose-700'
                                : 'text-amber-700'
                            }`}
                          >
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              {budgetSummary.presupuestoExcedido
                                ? 'Presupuesto excedido'
                                : 'Consumo igual o superior al 80 %'}
                            </span>
                          </p>
                        )}

                      {budgetSummary.cantidadPendientes > 0 && (
                        <p className="mt-1 text-xs text-amber-700 tabular-nums">
                          {budgetSummary.cantidadPendientes} gasto(s) pendiente(s) de aprobación
                        </p>
                      )}
                    </div>

                    {/* Acciones */}
                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/viajes/${viaje.id}`)}
                        data-testid={`view-viaje-${viaje.id}`}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                      >
                        <span>Gestionar</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(viaje)}
                          aria-label={`Editar viaje ${viaje.nombre}`}
                          data-testid={`edit-viaje-${viaje.id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingViaje(viaje)}
                          aria-label={`Eliminar viaje ${viaje.nombre}`}
                          data-testid={`delete-viaje-${viaje.id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Sugerencias económicas curadas (no modifican métricas del usuario) */}
        <EconomicRecommendations
          items={RECOMENDACIONES_ECONOMICAS}
          mode="viaje"
          onUseRecommendation={handleUseRecommendation}
          testId="viajes-economic-recommendations"
        />
      </div>

      {/* Modal de creación / edición */}
      <ViajeFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingViaje(null);
        }}
        onSave={handleSaveViaje}
        initialData={editingViaje}
        isSaving={isSaving}
      />

      {/* Modal de confirmación de borrado lógico */}
      <ConfirmModal
        isOpen={Boolean(deletingViaje)}
        onClose={() => setDeletingViaje(null)}
        onConfirm={handleConfirmSoftDelete}
        title="Eliminar viaje"
        description={`¿Deseas archivar el viaje "${deletingViaje?.nombre}"? Se aplicará un borrado lógico para ocultarlo de tu listado activo sin perder la integridad histórica.`}
        confirmLabel="Sí, eliminar viaje"
        isLoading={isDeleting}
        testId="delete-viaje-confirm-modal"
      />
    </MainLayout>
  );
}
