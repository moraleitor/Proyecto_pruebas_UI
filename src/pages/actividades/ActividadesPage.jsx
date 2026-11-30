import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, Edit3, Lock, Plus, Trash2 } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import MainLayout from '../../components/layout/MainLayout';
import actividadesService from '../../services/actividadesService';
import viajesService from '../../services/viajesService';
import { isViajeBloqueado } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { validateActividadForm } from '../../utils/validators';

const getActividadId = (item) => item?.id_actividad ?? item?.id;
const getViajeId = (item) => item?.id_viaje ?? item?.id;

export default function ActividadesPage() {
  const [actividades, setActividades] = useState([]);
  const [viajes, setViajes] = useState([]);
  const [selectedViajeId, setSelectedViajeId] = useState('todos');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    viaje: '',
    nombre: '',
    descripcion: '',
    fecha: '',
    hora: '09:00',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [actList, viajesList] = await Promise.all([
        actividadesService.list(),
        viajesService.list(),
      ]);
      setActividades(actList.filter((a) => a.activo !== false));
      setViajes(viajesList.filter((v) => v.activo !== false));
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No fue posible cargar el cronograma de actividades.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const viajeMap = useMemo(() => {
    const map = new Map();
    viajes.forEach((v) => map.set(Number(getViajeId(v)), v));
    return map;
  }, [viajes]);

  const selectedTrip =
    selectedViajeId !== 'todos'
      ? viajeMap.get(Number(selectedViajeId))
      : null;
  const isSelectedTripLocked = selectedTrip
    ? isViajeBloqueado(selectedTrip.estado)
    : false;

  const unlockedTrips = useMemo(
    () => viajes.filter((v) => !isViajeBloqueado(v.estado)),
    [viajes]
  );

  const filteredActividades = useMemo(() => {
    const base =
      selectedViajeId === 'todos'
        ? actividades
        : actividades.filter(
            (a) => Number(a.viaje) === Number(selectedViajeId)
          );
    return [...base].sort((a, b) =>
      `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`)
    );
  }, [actividades, selectedViajeId]);

  const openCreate = () => {
    const defaultTrip =
      selectedTrip && !isSelectedTripLocked ? selectedTrip : unlockedTrips[0];
    const defaultTripId = defaultTrip ? getViajeId(defaultTrip) : '';
    setEditing(null);
    setForm({
      viaje: defaultTripId ? String(defaultTripId) : '',
      nombre: '',
      descripcion: '',
      fecha: defaultTrip?.fecha_inicio || '',
      hora: '09:00',
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (act) => {
    setEditing(act);
    setForm({
      viaje: String(act.viaje),
      nombre: act.nombre || '',
      descripcion: act.descripcion || '',
      fecha: act.fecha || '',
      hora: act.hora || '09:00',
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const targetTrip = viajeMap.get(Number(form.viaje));
    const errors = validateActividadForm(form, targetTrip);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    try {
      const editingId = getActividadId(editing);
      if (editingId) {
        const updated = await actividadesService.update(editingId, form);
        const updatedId = getActividadId(updated);
        setActividades((prev) =>
          prev.map((item) =>
            getActividadId(item) === updatedId || getActividadId(item) === editingId
              ? updated
              : item
          )
        );
      } else {
        const created = await actividadesService.create(form);
        setActividades((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo guardar la actividad.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      const targetId = getActividadId(deletingItem);
      await actividadesService.softDelete(targetId);
      setActividades((prev) =>
        prev.filter((a) => getActividadId(a) !== targetId)
      );
      setDeletingItem(null);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo eliminar la actividad.');
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const formTargetTrip = viajeMap.get(Number(form.viaje));

  return (
    <MainLayout
      title="Actividades e Itinerario"
      breadcrumb="TravelMate · Actividades"
      primaryAction={
        <button
          type="button"
          onClick={openCreate}
          disabled={isSelectedTripLocked || unlockedTrips.length === 0}
          data-testid="create-actividad-button"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nueva actividad</span>
        </button>
      }
    >
      <div className="space-y-6">
        {errorMsg && (
          <AlertBanner
            variant="error"
            message={errorMsg}
            onDismiss={() => setErrorMsg('')}
            testId="actividades-error-alert"
          />
        )}

        {isSelectedTripLocked && (
          <AlertBanner
            variant="warning"
            title="Viaje bloqueado para nuevas actividades"
            message={`El viaje "${selectedTrip.nombre}" está marcado como ${selectedTrip.estado}. No es posible programar nuevas actividades.`}
            testId="actividades-locked-alert"
          />
        )}

        <div className="flex flex-col gap-3 rounded-3xl border border-slate-200/90 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <label
              htmlFor="actividades-viaje-filter"
              className="text-sm font-medium text-slate-700 whitespace-nowrap"
            >
              Filtrar por viaje:
            </label>
            <select
              id="actividades-viaje-filter"
              value={selectedViajeId}
              onChange={(e) => setSelectedViajeId(e.target.value)}
              data-testid="actividades-viaje-filter"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="todos">Todos los viajes</option>
              {viajes.map((v) => {
                const tripId = getViajeId(v);
                return (
                  <option key={tripId} value={String(tripId)}>
                    {v.nombre}
                  </option>
                );
              })}
            </select>
            {selectedTrip && <StatusBadge value={selectedTrip.estado} type="viaje" />}
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {filteredActividades.length} actividad(es) programada(s)
          </p>
        </div>

        {isLoading ? (
          <TableRowsSkeleton rows={4} />
        ) : filteredActividades.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No hay actividades registradas"
            description="Planifica visitas, recorridos y horarios dentro del rango de fechas de cada viaje."
            actionLabel={
              !isSelectedTripLocked && unlockedTrips.length > 0
                ? 'Programar actividad'
                : undefined
            }
            onAction={
              !isSelectedTripLocked && unlockedTrips.length > 0
                ? openCreate
                : undefined
            }
            testId="actividades-empty-state"
          />
        ) : (
          <div className="divide-y divide-slate-100 rounded-3xl border border-slate-200/90 bg-white shadow-xs">
            {filteredActividades.map((act) => {
              const actId = getActividadId(act);
              const trip = viajeMap.get(Number(act.viaje));
              const locked = trip ? isViajeBloqueado(trip.estado) : false;
              return (
                <div
                  key={actId}
                  data-testid={`actividad-row-${actId}`}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-indigo-700 tabular-nums">
                        {formatDate(act.fecha)} · {act.hora}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{trip?.nombre || `Viaje #${act.viaje}`}</span>
                      {locked && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Viaje cerrado
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">
                      {act.nombre}
                    </h3>
                    {act.descripcion && (
                      <p className="mt-1 text-sm text-slate-600">
                        {act.descripcion}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {!locked && (
                      <button
                        type="button"
                        onClick={() => openEdit(act)}
                        aria-label={`Editar ${act.nombre}`}
                        data-testid={`edit-actividad-${actId}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeletingItem(act)}
                      aria-label={`Eliminar ${act.nombre}`}
                      data-testid={`delete-actividad-${actId}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar actividad' : 'Nueva actividad'}
        subtitle={
          formTargetTrip
            ? `Rango permitido: ${formatDate(formTargetTrip.fecha_inicio)} al ${formatDate(formTargetTrip.fecha_fin)}`
            : 'Selecciona un viaje activo.'
        }
        testId="actividad-form-modal"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="actividad-viaje"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Viaje
            </label>
            <select
              id="actividad-viaje"
              value={form.viaje}
              disabled={Boolean(editing)}
              onChange={(e) => {
                setForm((p) => ({ ...p, viaje: e.target.value }));
                setFieldErrors((p) => ({ ...p, viaje: '', fecha: '' }));
              }}
              data-testid="actividad-viaje-select"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:opacity-60"
            >
              <option value="">Selecciona un viaje activo</option>
              {unlockedTrips.map((v) => {
                const tripId = getViajeId(v);
                return (
                  <option key={tripId} value={String(tripId)}>
                    {v.nombre}
                  </option>
                );
              })}
            </select>
            {fieldErrors.viaje && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.viaje}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="actividad-nombre"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nombre de la actividad
            </label>
            <input
              id="actividad-nombre"
              type="text"
              value={form.nombre}
              onChange={(e) => {
                setForm((p) => ({ ...p, nombre: e.target.value }));
                setFieldErrors((p) => ({ ...p, nombre: '' }));
              }}
              placeholder="Ej. Visita guiada al museo"
              data-testid="actividad-nombre-input"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {fieldErrors.nombre && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.nombre}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="actividad-fecha"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Fecha
              </label>
              <input
                id="actividad-fecha"
                type="date"
                value={form.fecha}
                onChange={(e) => {
                  setForm((p) => ({ ...p, fecha: e.target.value }));
                  setFieldErrors((p) => ({ ...p, fecha: '' }));
                }}
                data-testid="actividad-fecha-input"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              {fieldErrors.fecha && (
                <p
                  role="alert"
                  data-testid="actividad-fecha-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {fieldErrors.fecha}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="actividad-hora"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Hora
              </label>
              <input
                id="actividad-hora"
                type="time"
                value={form.hora}
                onChange={(e) => {
                  setForm((p) => ({ ...p, hora: e.target.value }));
                  setFieldErrors((p) => ({ ...p, hora: '' }));
                }}
                data-testid="actividad-hora-input"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              {fieldErrors.hora && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.hora}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="actividad-descripcion"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Descripción
            </label>
            <textarea
              id="actividad-descripcion"
              rows={3}
              value={form.descripcion}
              onChange={(e) =>
                setForm((p) => ({ ...p, descripcion: e.target.value }))
              }
              placeholder="Detalles de punto de encuentro, entradas o recomendaciones..."
              data-testid="actividad-descripcion-input"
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
              data-testid="actividad-form-submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSaving ? 'Guardando...' : 'Guardar actividad'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar actividad"
        description={`¿Deseas archivar la actividad "${deletingItem?.nombre}" mediante borrado lógico?`}
        confirmLabel="Eliminar actividad"
        isLoading={isDeleting}
      />
    </MainLayout>
  );
}