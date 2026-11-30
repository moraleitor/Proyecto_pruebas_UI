import { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit3, MapPin, Plus, Trash2 } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import ConfirmModal from '../../components/common/ConfirmModal';
import EconomicRecommendations from '../../components/common/EconomicRecommendations';
import EmptyState from '../../components/common/EmptyState';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import Modal from '../../components/common/Modal';
import SafeImage from '../../components/common/SafeImage';
import MainLayout from '../../components/layout/MainLayout';
import destinosService from '../../services/destinosService';
import viajesService from '../../services/viajesService';
import { RECOMENDACIONES_ECONOMICAS } from '../../utils/recommendations';
import { validateDestinoForm } from '../../utils/validators';

const getDestinoId = (item) => item?.id_destino ?? item?.id;

export default function DestinosPage() {
  const [destinos, setDestinos] = useState([]);
  const [viajes, setViajes] = useState([]);
  const [selectedViajeId, setSelectedViajeId] = useState('todos');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    viaje: '',
    nombre: '',
    latitud: '',
    longitud: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [destList, viajesList] = await Promise.all([
        destinosService.list(),
        viajesService.list(),
      ]);
      const activeTrips = viajesList.filter((v) => v.activo !== false);
      setDestinos(destList.filter((d) => d.activo !== false));
      setViajes(activeTrips);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No fue posible cargar los destinos.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const viajeMap = useMemo(() => {
    const map = new Map();
    viajes.forEach((v) => map.set(Number(v.id_viaje ?? v.id), v));
    return map;
  }, [viajes]);

  const filteredDestinos = useMemo(() => {
    if (selectedViajeId === 'todos') return destinos;
    return destinos.filter((d) => Number(d.viaje) === Number(selectedViajeId));
  }, [destinos, selectedViajeId]);

  const openCreate = () => {
    setEditing(null);
    const firstTripId = viajes[0] ? getDestinoId(viajes[0]) ?? viajes[0].id_viaje ?? viajes[0].id : '';
    setForm({
      viaje:
        selectedViajeId !== 'todos'
          ? selectedViajeId
          : firstTripId
            ? String(firstTripId)
            : '',
      nombre: '',
      latitud: '',
      longitud: '',
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleUseRecommendation = (rec) => {
    if (viajes.length === 0) {
      setErrorMsg(
        'Primero crea un viaje en la sección Viajes para poder asociarle este destino recomendado.'
      );
      return;
    }
    const firstTripId = viajes[0].id_viaje ?? viajes[0].id;
    setEditing(null);
    setForm({
      viaje:
        selectedViajeId !== 'todos'
          ? selectedViajeId
          : String(firstTripId),
      nombre: rec.destinoNombre,
      latitud: String(rec.latitud),
      longitud: String(rec.longitud),
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (destino) => {
    setEditing(destino);
    setForm({
      viaje: String(destino.viaje),
      nombre: destino.nombre,
      latitud: String(destino.latitud),
      longitud: String(destino.longitud),
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateDestinoForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    try {
      const editingId = getDestinoId(editing);
      if (editingId) {
        const updated = await destinosService.update(editingId, form);
        const updatedId = getDestinoId(updated);
        setDestinos((prev) =>
          prev.map((item) =>
            getDestinoId(item) === updatedId || getDestinoId(item) === editingId
              ? updated
              : item
          )
        );
      } else {
        const created = await destinosService.create(form);
        setDestinos((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo guardar el destino.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      const targetId = getDestinoId(deletingItem);
      await destinosService.softDelete(targetId);
      setDestinos((prev) => prev.filter((d) => getDestinoId(d) !== targetId));
      setDeletingItem(null);
    } catch (err) {
      setErrorMsg(err.userMessage || 'Error al eliminar destino.');
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <MainLayout
      title="Destinos y Coordenadas"
      breadcrumb="TravelMate · Destinos"
      primaryAction={
        <button
          type="button"
          onClick={openCreate}
          disabled={viajes.length === 0}
          data-testid="create-destino-button"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nuevo destino</span>
        </button>
      }
    >
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-r from-indigo-700 via-violet-700 to-indigo-900 text-white shadow-sm">
          <SafeImage
            src="/src/assets/images/travel_lisbon_tram_1795932150994.jpg"
            alt="Destinos urbanos y rutas"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-indigo-950/85 via-indigo-900/65 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 p-6 sm:p-7">
            <p className="text-xs font-semibold text-indigo-200">
              Geolocalización de paradas
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight">
              Registra coordenadas precisas para cada etapa de tu ruta
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-indigo-100">
              Guarda destinos propios con validación de latitud y longitud o pre-llena el formulario desde nuestras ideas económicas.
            </p>
          </div>
        </div>

        {errorMsg && (
          <AlertBanner
            variant="error"
            message={errorMsg}
            onDismiss={() => setErrorMsg('')}
            testId="destinos-error-alert"
          />
        )}

        <div className="flex flex-col gap-3 rounded-3xl border border-slate-200/90 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <label
              htmlFor="destinos-viaje-filter"
              className="text-sm font-medium text-slate-700 whitespace-nowrap"
            >
              Filtrar por viaje:
            </label>
            <select
              id="destinos-viaje-filter"
              value={selectedViajeId}
              onChange={(e) => setSelectedViajeId(e.target.value)}
              data-testid="destinos-viaje-filter"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="todos">Todos los viajes</option>
              {viajes.map((v) => {
                const tripId = v.id_viaje ?? v.id;
                return (
                  <option key={tripId} value={String(tripId)}>
                    {v.nombre}
                  </option>
                );
              })}
            </select>
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {filteredDestinos.length} destino(s) activo(s)
          </p>
        </div>

        {isLoading ? (
          <TableRowsSkeleton rows={4} />
        ) : filteredDestinos.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="Sin destinos registrados"
            description="Agrega ciudades o puntos de interés con sus coordenadas geográficas (latitud y longitud)."
            actionLabel={viajes.length > 0 ? 'Agregar destino' : undefined}
            onAction={viajes.length > 0 ? openCreate : undefined}
            testId="destinos-empty-state"
          />
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm" data-testid="destinos-table">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Destino</th>
                    <th className="px-6 py-3.5">Viaje</th>
                    <th className="px-6 py-3.5 text-right">Latitud</th>
                    <th className="px-6 py-3.5 text-right">Longitud</th>
                    <th className="px-6 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDestinos.map((destino) => {
                    const destinoId = getDestinoId(destino);
                    const trip = viajeMap.get(Number(destino.viaje));
                    return (
                      <tr
                        key={destinoId}
                        data-testid={`destino-row-${destinoId}`}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {destino.nombre}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {trip?.nombre || `Viaje #${destino.viaje}`}
                        </td>
                        <td className="px-6 py-4 text-right font-mono tabular-nums text-slate-700">
                          {Number(destino.latitud).toFixed(4)}
                        </td>
                        <td className="px-6 py-4 text-right font-mono tabular-nums text-slate-700">
                          {Number(destino.longitud).toFixed(4)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(destino)}
                              aria-label={`Editar ${destino.nombre}`}
                              data-testid={`edit-destino-${destinoId}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingItem(destino)}
                              aria-label={`Eliminar ${destino.nombre}`}
                              data-testid={`delete-destino-${destinoId}`}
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

        <EconomicRecommendations
          title="Ideas y destinos económicos con coordenadas"
          subtitle="Selecciona cualquier destino sugerido para pre-llenar el formulario con su ubicación de referencia."
          items={RECOMENDACIONES_ECONOMICAS}
          mode="destino"
          onUseRecommendation={handleUseRecommendation}
          testId="destinos-economic-recommendations"
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar destino' : 'Nuevo destino'}
        subtitle="Latitud válida entre -90 y 90 · Longitud entre -180 y 180."
        testId="destino-form-modal"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="destino-viaje"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Viaje asociado
            </label>
            <select
              id="destino-viaje"
              value={form.viaje}
              onChange={(e) => {
                setForm((p) => ({ ...p, viaje: e.target.value }));
                setFieldErrors((p) => ({ ...p, viaje: '' }));
              }}
              data-testid="destino-viaje-select"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="">Selecciona un viaje</option>
              {viajes.map((v) => {
                const tripId = v.id_viaje ?? v.id;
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
              htmlFor="destino-nombre"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nombre del destino
            </label>
            <input
              id="destino-nombre"
              type="text"
              value={form.nombre}
              onChange={(e) => {
                setForm((p) => ({ ...p, nombre: e.target.value }));
                setFieldErrors((p) => ({ ...p, nombre: '' }));
              }}
              placeholder="Ej. Barrio de Gion, Kioto"
              data-testid="destino-nombre-input"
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
                htmlFor="destino-latitud"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Latitud (-90 a 90)
              </label>
              <input
                id="destino-latitud"
                type="number"
                step="any"
                value={form.latitud}
                onChange={(e) => {
                  setForm((p) => ({ ...p, latitud: e.target.value }));
                  setFieldErrors((p) => ({ ...p, latitud: '' }));
                }}
                placeholder="35.0037"
                data-testid="destino-latitud-input"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              {fieldErrors.latitud && (
                <p
                  role="alert"
                  data-testid="destino-latitud-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {fieldErrors.latitud}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="destino-longitud"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Longitud (-180 a 180)
              </label>
              <input
                id="destino-longitud"
                type="number"
                step="any"
                value={form.longitud}
                onChange={(e) => {
                  setForm((p) => ({ ...p, longitud: e.target.value }));
                  setFieldErrors((p) => ({ ...p, longitud: '' }));
                }}
                placeholder="135.7785"
                data-testid="destino-longitud-input"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              {fieldErrors.longitud && (
                <p
                  role="alert"
                  data-testid="destino-longitud-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {fieldErrors.longitud}
                </p>
              )}
            </div>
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
              data-testid="destino-form-submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSaving ? 'Guardando...' : 'Guardar destino'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar destino"
        description={`¿Deseas archivar el destino "${deletingItem?.nombre}" mediante borrado lógico?`}
        confirmLabel="Eliminar destino"
        isLoading={isDeleting}
      />
    </MainLayout>
  );
}