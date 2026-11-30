import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Plus, Trash2, Wallet, X } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import ApproxCurrencyNote from '../../components/common/ApproxCurrencyNote';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import MainLayout from '../../components/layout/MainLayout';
import gastosService from '../../services/gastosService';
import viajesService from '../../services/viajesService';
import {
  GASTO_CATEGORIAS,
  isViajeBloqueado,
} from '../../utils/constants';
import {
  calculateBudgetSummary,
  formatCurrency,
  formatDate,
} from '../../utils/formatters';
import { validateGastoForm } from '../../utils/validators';

export default function GastosPage() {
  const [gastos, setGastos] = useState([]);
  const [viajes, setViajes] = useState([]);
  const [selectedViajeId, setSelectedViajeId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    viaje: '',
    descripcion: '',
    categoria: 'alimentacion',
    monto: '',
    fecha: new Date().toISOString().slice(0, 10),
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [gastosList, viajesList] = await Promise.all([
        gastosService.list(),
        viajesService.list(),
      ]);
      const activeTrips = viajesList.filter((v) => v.activo !== false);
      setGastos(gastosList.filter((g) => g.activo !== false));
      setViajes(activeTrips);
      if (activeTrips.length > 0) {
        setSelectedViajeId((prev) => prev || String(activeTrips[0].id));
      }
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No fue posible cargar los gastos y presupuestos.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedTrip = useMemo(
    () => viajes.find((v) => String(v.id) === String(selectedViajeId)) || null,
    [viajes, selectedViajeId]
  );

  const isTripLocked = selectedTrip
    ? isViajeBloqueado(selectedTrip.estado)
    : false;

  const tripExpenses = useMemo(() => {
    if (!selectedTrip) return [];
    return gastos.filter((g) => Number(g.viaje) === Number(selectedTrip.id));
  }, [gastos, selectedTrip]);

  const budgetSummary = useMemo(
    () => calculateBudgetSummary(selectedTrip, gastos),
    [selectedTrip, gastos]
  );

  const openCreate = () => {
    setForm({
      viaje: selectedTrip ? String(selectedTrip.id) : '',
      descripcion: '',
      categoria: 'alimentacion',
      monto: '',
      fecha:
        selectedTrip?.fecha_inicio || new Date().toISOString().slice(0, 10),
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateGastoForm(form, selectedTrip);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    try {
      const created = await gastosService.create(form);
      setGastos((prev) => [created, ...prev]);
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo registrar el gasto.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleApproval = async (gastoId, nextState) => {
    try {
      const updated = await gastosService.updateApproval(gastoId, nextState);
      setGastos((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No se pudo actualizar el estado de aprobación.'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      await gastosService.softDelete(deletingItem.id);
      setGastos((prev) => prev.filter((g) => g.id !== deletingItem.id));
      setDeletingItem(null);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo eliminar el gasto.');
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <MainLayout
      title="Gastos y Control de Presupuesto"
      breadcrumb="TravelMate · Finanzas del viaje"
      primaryAction={
        <button
          type="button"
          onClick={openCreate}
          disabled={!selectedTrip || isTripLocked}
          data-testid="create-gasto-button"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Registrar gasto</span>
        </button>
      }
    >
      <div className="space-y-6">
        {errorMsg && (
          <AlertBanner
            variant="error"
            message={errorMsg}
            onDismiss={() => setErrorMsg('')}
          />
        )}

        {/* Selector de viaje */}
        <div className="flex flex-col gap-3 rounded-3xl border border-slate-200/90 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="gastos-viaje-select"
              className="text-sm font-medium text-slate-700 whitespace-nowrap"
            >
              Viaje seleccionado:
            </label>
            <select
              id="gastos-viaje-select"
              value={selectedViajeId}
              onChange={(e) => setSelectedViajeId(e.target.value)}
              data-testid="gastos-viaje-select"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              {viajes.map((v) => (
                <option key={v.id} value={String(v.id)}>
                  {v.nombre}
                </option>
              ))}
            </select>
            {selectedTrip && (
              <StatusBadge value={selectedTrip.estado} type="viaje" />
            )}
          </div>
          {selectedTrip && (
            <p className="text-xs text-slate-500 tabular-nums">
              Duración: {budgetSummary.diasViaje} día(s)
            </p>
          )}
        </div>

        {isTripLocked && selectedTrip && (
          <AlertBanner
            variant="warning"
            title="Registro de gastos bloqueado"
            message={`El viaje "${selectedTrip.nombre}" está ${selectedTrip.estado}. No puedes agregar nuevos gastos.`}
            testId="gastos-locked-alert"
          />
        )}

        {selectedTrip && budgetSummary.alertaPresupuesto && (
          <AlertBanner
            variant={budgetSummary.presupuestoExcedido ? 'error' : 'warning'}
            title={
              budgetSummary.presupuestoExcedido
                ? 'Presupuesto excedido (> 100 %)'
                : 'Alerta de presupuesto (≥ 80 %)'
            }
            message={`El consumo aprobado de "${selectedTrip.nombre}" alcanzó el ${budgetSummary.porcentajeUsado.toFixed(1)} % (${formatCurrency(budgetSummary.totalEjecutado)} de ${formatCurrency(budgetSummary.presupuesto)}).`}
            testId="gastos-budget-warning"
          />
        )}

        {isLoading ? (
          <TableRowsSkeleton rows={4} />
        ) : !selectedTrip ? (
          <EmptyState
            icon={Wallet}
            title="Crea un viaje primero"
            description="Necesitas al menos un viaje activo para registrar y monitorear gastos."
          />
        ) : (
          <>
            {/* Panel de métricas financieras */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-900">
                    Ejecución presupuestal
                  </h2>
                  <span className="font-mono text-sm font-bold tabular-nums text-indigo-700">
                    {budgetSummary.porcentajeUsado.toFixed(1)} % ejecutado
                  </span>
                </div>

                <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      budgetSummary.presupuestoExcedido
                        ? 'bg-rose-600'
                        : budgetSummary.alertaPresupuesto
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${budgetSummary.porcentajeVisual}%` }}
                  />
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-slate-500">Presupuesto</p>
                    <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                      {formatCurrency(budgetSummary.presupuesto)}
                    </p>
                    <ApproxCurrencyNote
                      amountUsd={budgetSummary.presupuesto}
                      testId="gastos-presupuesto-approx"
                      className="mt-0.5"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Aprobado</p>
                    <p className="mt-1 font-mono text-base font-bold tabular-nums text-emerald-700">
                      {formatCurrency(budgetSummary.totalEjecutado)}
                    </p>
                    <ApproxCurrencyNote
                      amountUsd={budgetSummary.totalEjecutado}
                      testId="gastos-aprobado-approx"
                      className="mt-0.5"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Disponible</p>
                    <p
                      className={`mt-1 font-mono text-base font-bold tabular-nums ${
                        budgetSummary.restante < 0
                          ? 'text-rose-700'
                          : 'text-slate-900'
                      }`}
                    >
                      {formatCurrency(budgetSummary.restante)}
                    </p>
                    <ApproxCurrencyNote
                      amountUsd={budgetSummary.restante}
                      testId="gastos-disponible-approx"
                      className="mt-0.5"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Promedio diario</p>
                    <p className="mt-1 font-mono text-base font-bold tabular-nums text-indigo-700">
                      {formatCurrency(budgetSummary.promedioDiario)}
                    </p>
                    <ApproxCurrencyNote
                      amountUsd={budgetSummary.promedioDiario}
                      testId="gastos-promedio-approx"
                      className="mt-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Desglose por categoría */}
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
                <h2 className="text-base font-semibold text-slate-900">
                  Desglose por categoría
                </h2>
                {budgetSummary.desgloseCategorias.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Sin gastos aprobados en este viaje.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {budgetSummary.desgloseCategorias.map((cat) => (
                      <div key={cat.value}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">
                            {cat.label}
                          </span>
                          <span className="font-mono tabular-nums text-slate-900">
                            {formatCurrency(cat.total)} ({cat.porcentaje.toFixed(0)} %)
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-600"
                            style={{ width: `${cat.porcentaje}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Tabla de gastos */}
            {tripExpenses.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="No hay gastos registrados en este viaje"
                description="Registra tus consumos para llevar control por categoría y aprobar gastos pendientes."
                actionLabel={!isTripLocked ? 'Registrar gasto' : undefined}
                onAction={!isTripLocked ? openCreate : undefined}
              />
            ) : (
              <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm" data-testid="gastos-table">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="px-6 py-3.5">Descripción</th>
                        <th className="px-6 py-3.5">Categoría</th>
                        <th className="px-6 py-3.5">Fecha</th>
                        <th className="px-6 py-3.5">Estado</th>
                        <th className="px-6 py-3.5 text-right">Monto</th>
                        <th className="px-6 py-3.5 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tripExpenses.map((gasto) => {
                        const catLabel =
                          GASTO_CATEGORIAS.find(
                            (c) => c.value === gasto.categoria
                          )?.label || gasto.categoria;
                        return (
                          <tr
                            key={gasto.id}
                            data-testid={`gasto-row-${gasto.id}`}
                            className="hover:bg-slate-50/70"
                          >
                            <td className="px-6 py-4 font-medium text-slate-900">
                              {gasto.descripcion}
                            </td>
                            <td className="px-6 py-4 text-slate-600">
                              {catLabel}
                            </td>
                            <td className="px-6 py-4 font-mono text-xs tabular-nums text-slate-600">
                              {formatDate(gasto.fecha)}
                            </td>
                            <td className="px-6 py-4">
                              <StatusBadge
                                value={gasto.estado_aprobacion}
                                type="gasto"
                              />
                            </td>
                            <td className="px-6 py-4 text-right font-mono font-semibold tabular-nums text-slate-900">
                              <span>{formatCurrency(gasto.monto)}</span>
                              <ApproxCurrencyNote
                                amountUsd={gasto.monto}
                                className="mt-0.5 font-normal"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex justify-end gap-1.5">
                                {gasto.estado_aprobacion === 'pendiente' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleApproval(gasto.id, 'aprobado')
                                      }
                                      title="Aprobar gasto"
                                      aria-label={`Aprobar ${gasto.descripcion}`}
                                      data-testid={`approve-gasto-${gasto.id}`}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                    >
                                      <Check className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleApproval(gasto.id, 'rechazado')
                                      }
                                      title="Rechazar gasto"
                                      aria-label={`Rechazar ${gasto.descripcion}`}
                                      data-testid={`reject-gasto-${gasto.id}`}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setDeletingItem(gasto)}
                                  aria-label={`Eliminar ${gasto.descripcion}`}
                                  data-testid={`delete-gasto-${gasto.id}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar gasto"
        subtitle="Si el monto acumulado supera el presupuesto, el gasto quedará pendiente de aprobación."
        testId="gasto-form-modal"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="gasto-descripcion"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Descripción
            </label>
            <input
              id="gasto-descripcion"
              type="text"
              value={form.descripcion}
              onChange={(e) => {
                setForm((p) => ({ ...p, descripcion: e.target.value }));
                setFieldErrors((p) => ({ ...p, descripcion: '' }));
              }}
              placeholder="Ej. Tren rápido Shinkansen"
              data-testid="gasto-descripcion-input"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {fieldErrors.descripcion && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.descripcion}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="gasto-categoria"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Categoría
              </label>
              <select
                id="gasto-categoria"
                value={form.categoria}
                onChange={(e) =>
                  setForm((p) => ({ ...p, categoria: e.target.value }))
                }
                data-testid="gasto-categoria-select"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {GASTO_CATEGORIAS.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="gasto-monto"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Monto (USD)
              </label>
              <input
                id="gasto-monto"
                type="number"
                min="0.01"
                step="0.01"
                value={form.monto}
                onChange={(e) => {
                  setForm((p) => ({ ...p, monto: e.target.value }));
                  setFieldErrors((p) => ({ ...p, monto: '' }));
                }}
                placeholder="120.00"
                data-testid="gasto-monto-input"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              {fieldErrors.monto && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.monto}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="gasto-fecha"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Fecha
            </label>
            <input
              id="gasto-fecha"
              type="date"
              value={form.fecha}
              onChange={(e) => {
                setForm((p) => ({ ...p, fecha: e.target.value }));
                setFieldErrors((p) => ({ ...p, fecha: '' }));
              }}
              data-testid="gasto-fecha-input"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              data-testid="gasto-form-submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSaving ? 'Guardando...' : 'Guardar gasto'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar gasto"
        description={`¿Deseas archivar el gasto "${deletingItem?.descripcion}" mediante borrado lógico?`}
        confirmLabel="Eliminar gasto"
        isLoading={isDeleting}
      />
    </MainLayout>
  );
}
