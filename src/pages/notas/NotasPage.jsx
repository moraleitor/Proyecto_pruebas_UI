import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Edit3,
  Plus,
  Square,
  StickyNote,
  Trash2,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import Modal from '../../components/common/Modal';
import MainLayout from '../../components/layout/MainLayout';
import notasService from '../../services/notasService';
import viajesService from '../../services/viajesService';
import { validateNotaForm } from '../../utils/validators';

const getNotaId = (n) => n?.id_nota ?? n?.id;
const getViajeId = (v) => v?.id_viaje ?? v?.id;

export default function NotasPage() {
  const [notas, setNotas] = useState([]);
  const [viajes, setViajes] = useState([]);
  const [filterMode, setFilterMode] = useState('todas');
  const [selectedViajeId, setSelectedViajeId] = useState('todos');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    viaje: '',
    contenido: '',
    es_pendiente: true,
    completada: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [notasList, viajesList] = await Promise.all([
        notasService.list(),
        viajesService.list(),
      ]);
      setNotas(notasList.filter((n) => n.activo !== false));
      setViajes(viajesList.filter((v) => v.activo !== false));
    } catch (err) {
      setErrorMsg(err.userMessage || 'No fue posible cargar las notas.');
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

  const filteredNotas = useMemo(() => {
    return notas.filter((n) => {
      const matchesViaje =
        selectedViajeId === 'todos' ||
        Number(n.viaje) === Number(selectedViajeId);
      const matchesMode =
        filterMode === 'todas'
          ? true
          : filterMode === 'pendientes'
            ? n.es_pendiente && !n.completada
            : filterMode === 'completadas'
              ? n.es_pendiente && n.completada
              : !n.es_pendiente;
      return matchesViaje && matchesMode;
    });
  }, [notas, selectedViajeId, filterMode]);

  const openCreate = () => {
    setEditing(null);
    const firstTripId = viajes[0] ? getViajeId(viajes[0]) : '';
    setForm({
      viaje:
        selectedViajeId !== 'todos'
          ? selectedViajeId
          : firstTripId
            ? String(firstTripId)
            : '',
      contenido: '',
      es_pendiente: true,
      completada: false,
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (nota) => {
    const currentId = getNotaId(nota);
    const latestNota =
      notas.find((item) => getNotaId(item) === currentId) || nota;
    setEditing(latestNota);
    setForm({
      viaje: latestNota.viaje != null ? String(latestNota.viaje) : '',
      contenido: latestNota.contenido || '',
      es_pendiente: Boolean(latestNota.es_pendiente),
      completada: Boolean(latestNota.completada),
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleToggleCompleted = async (nota) => {
    if (!nota.es_pendiente) return;
    const notaId = getNotaId(nota);
    try {
      const updated = await notasService.toggleCompleted(
        notaId,
        !nota.completada
      );
      const updatedId = getNotaId(updated);
      setNotas((prev) =>
        prev.map((item) =>
          getNotaId(item) === updatedId || getNotaId(item) === notaId
            ? { ...item, ...updated }
            : item
        )
      );
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No se pudo actualizar el estado de la tarea.'
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateNotaForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        viaje: form.viaje,
        contenido: form.contenido.trim(),
        es_pendiente: Boolean(form.es_pendiente),
        completada: form.es_pendiente ? Boolean(form.completada) : false,
      };

      const editingId = getNotaId(editing);
      if (editingId) {
        const updated = await notasService.update(editingId, payload);
        const updatedId = getNotaId(updated);
        const merged = {
          ...editing,
          ...updated,
          contenido: updated?.contenido ?? payload.contenido,
        };
        setNotas((prev) =>
          prev.map((item) =>
            getNotaId(item) === updatedId || getNotaId(item) === editingId
              ? merged
              : item
          )
        );
      } else {
        const created = await notasService.create(payload);
        setNotas((prev) => [created, ...prev]);
      }
      setModalOpen(false);
      setEditing(null);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo guardar la nota.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      const targetId = getNotaId(deletingItem);
      await notasService.softDelete(targetId);
      setNotas((prev) => prev.filter((n) => getNotaId(n) !== targetId));
      setDeletingItem(null);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo eliminar la nota.');
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <MainLayout
      title="Notas y Pendientes"
      breadcrumb="TravelMate · Recordatorios"
      primaryAction={
        <button
          type="button"
          onClick={openCreate}
          disabled={viajes.length === 0}
          data-testid="create-nota-button"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nueva nota</span>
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

        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/90 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filtrar notas y pendientes"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-slate-100/80 p-1"
          >
            {[
              { id: 'todas', label: 'Todas' },
              { id: 'pendientes', label: 'Pendientes activos' },
              { id: 'completadas', label: 'Completadas' },
              { id: 'informativas', label: 'Notas libres' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filterMode === tab.id}
                onClick={() => setFilterMode(tab.id)}
                data-testid={`filter-nota-${tab.id}`}
                className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  filterMode === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={selectedViajeId}
            onChange={(e) => setSelectedViajeId(e.target.value)}
            aria-label="Filtrar notas por viaje"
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
        </div>

        {isLoading ? (
          <TableRowsSkeleton rows={4} />
        ) : filteredNotas.length === 0 ? (
          <EmptyState
            icon={StickyNote}
            title="No hay notas o pendientes en esta vista"
            description="Anota recordatorios de equipaje, documentos o reservaciones por confirmar."
            actionLabel={viajes.length > 0 ? 'Agregar nota' : undefined}
            onAction={viajes.length > 0 ? openCreate : undefined}
          />
        ) : (
          <div className="divide-y divide-slate-100 rounded-3xl border border-slate-200/90 bg-white shadow-xs">
            {filteredNotas.map((nota) => {
              const notaId = getNotaId(nota);
              const trip = viajeMap.get(Number(nota.viaje));
              return (
                <div
                  key={notaId}
                  data-testid={`nota-row-${notaId}`}
                  className="flex items-start justify-between gap-4 p-5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    {nota.es_pendiente ? (
                      <button
                        type="button"
                        onClick={() => handleToggleCompleted(nota)}
                        aria-label={
                          nota.completada
                            ? `Desmarcar ${nota.contenido}`
                            : `Completar ${nota.contenido}`
                        }
                        data-testid={`toggle-nota-${notaId}`}
                        className={`mt-0.5 rounded-lg p-1 transition-colors ${
                          nota.completada
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-slate-400 hover:bg-indigo-50 hover:text-indigo-600'
                        }`}
                      >
                        {nota.completada ? (
                          <CheckSquare className="h-5 w-5" />
                        ) : (
                          <Square className="h-5 w-5" />
                        )}
                      </button>
                    ) : (
                      <StickyNote
                        className="mt-1 h-5 w-5 shrink-0 text-indigo-500"
                        aria-hidden="true"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-indigo-700">
                          {trip?.nombre || `Viaje #${nota.viaje}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {nota.es_pendiente
                            ? nota.completada
                              ? 'Pendiente completado'
                              : 'Pendiente por hacer'
                            : 'Nota informativa'}
                        </span>
                      </div>

                      <p
                        className={`mt-1 text-sm font-medium ${
                          nota.es_pendiente && nota.completada
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900'
                        }`}
                      >
                        {nota.contenido}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(nota)}
                      aria-label={`Editar ${nota.contenido}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(nota)}
                      aria-label={`Eliminar ${nota.contenido}`}
                      data-testid={`delete-nota-${notaId}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? 'Editar nota' : 'Nueva nota o pendiente'}
        testId="nota-form-modal"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="nota-viaje"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Viaje
            </label>
            <select
              id="nota-viaje"
              value={form.viaje}
              onChange={(e) => {
                setForm((p) => ({ ...p, viaje: e.target.value }));
                setFieldErrors((p) => ({ ...p, viaje: '' }));
              }}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="">Selecciona un viaje</option>
              {viajes.map((v) => {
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
              htmlFor="nota-contenido"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Contenido o recordatorio
            </label>
            <textarea
              id="nota-contenido"
              rows={3}
              value={form.contenido}
              onChange={(e) => {
                setForm((p) => ({ ...p, contenido: e.target.value }));
                setFieldErrors((p) => ({ ...p, contenido: '' }));
              }}
              placeholder="Ej. Confirmar seguro médico, llevar bloqueador solar y copia de reservas..."
              data-testid="nota-contenido-input"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {fieldErrors.contenido && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.contenido}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.es_pendiente}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  es_pendiente: e.target.checked,
                  completada: e.target.checked ? p.completada : false,
                }))
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Marcar como tarea pendiente (con casilla de verificación)</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setEditing(null);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              data-testid="nota-form-submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSaving ? 'Guardando...' : 'Guardar nota'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar nota"
        description={`¿Deseas archivar "${deletingItem?.contenido || 'esta nota'}" mediante borrado lógico?`}
        confirmLabel="Eliminar nota"
        isLoading={isDeleting}
      />
    </MainLayout>
  );
}