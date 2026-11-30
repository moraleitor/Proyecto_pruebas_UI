import { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit3, Landmark, Plus, Trash2 } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import ConfirmModal from '../../components/common/ConfirmModal';
import EconomicRecommendations from '../../components/common/EconomicRecommendations';
import EmptyState from '../../components/common/EmptyState';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import Modal from '../../components/common/Modal';
import SafeImage from '../../components/common/SafeImage';
import StatusBadge from '../../components/common/StatusBadge';
import MainLayout from '../../components/layout/MainLayout';
import destinosService from '../../services/destinosService';
import sitiosCulturalesService from '../../services/sitiosCulturalesService';
import viajesService from '../../services/viajesService';
import { SITIO_CULTURAL_TIPOS } from '../../utils/constants';
import { SUGERENCIAS_CULTURALES } from '../../utils/recommendations';
import { validateSitioCulturalForm } from '../../utils/validators';

export default function SitiosCulturalesPage() {
  const [sitios, setSitios] = useState([]);
  const [viajes, setViajes] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [selectedTipo, setSelectedTipo] = useState('todos');
  const [selectedViajeId, setSelectedViajeId] = useState('todos');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    viaje: '',
    destino: '',
    nombre: '',
    descripcion: '',
    tipo: 'patrimonio',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [sitiosList, viajesList, destList] = await Promise.all([
        sitiosCulturalesService.list(),
        viajesService.list(),
        destinosService.list(),
      ]);
      setSitios(sitiosList.filter((s) => s.activo !== false));
      setViajes(viajesList.filter((v) => v.activo !== false));
      setDestinos(destList.filter((d) => d.activo !== false));
    } catch (err) {
      setErrorMsg(
        err.userMessage || 'No fue posible cargar los sitios culturales.'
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
    viajes.forEach((v) => map.set(Number(v.id), v));
    return map;
  }, [viajes]);

  const destinoMap = useMemo(() => {
    const map = new Map();
    destinos.forEach((d) => map.set(Number(d.id), d));
    return map;
  }, [destinos]);

  const filteredSitios = useMemo(() => {
    return sitios.filter((s) => {
      const matchesTipo = selectedTipo === 'todos' || s.tipo === selectedTipo;
      const matchesViaje =
        selectedViajeId === 'todos' ||
        Number(s.viaje) === Number(selectedViajeId);
      return matchesTipo && matchesViaje;
    });
  }, [sitios, selectedTipo, selectedViajeId]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      viaje:
        selectedViajeId !== 'todos'
          ? selectedViajeId
          : viajes[0]?.id
            ? String(viajes[0].id)
            : '',
      destino: '',
      nombre: '',
      descripcion: '',
      tipo: 'patrimonio',
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleUseCulturalSuggestion = (item) => {
    if (viajes.length === 0) {
      setErrorMsg(
        'Primero crea un viaje en la sección Viajes para asociar este sitio cultural.'
      );
      return;
    }
    setEditing(null);
    setForm({
      viaje:
        selectedViajeId !== 'todos'
          ? selectedViajeId
          : String(viajes[0].id),
      destino: '',
      nombre: item.nombre,
      descripcion: `${item.descripcion} Tip económico: ${item.tipAhorro}`,
      tipo: item.tipo,
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (sitio) => {
    setEditing(sitio);
    setForm({
      viaje: String(sitio.viaje),
      destino: sitio.destino ? String(sitio.destino) : '',
      nombre: sitio.nombre,
      descripcion: sitio.descripcion || '',
      tipo: sitio.tipo,
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateSitioCulturalForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    try {
      if (editing?.id) {
        const updated = await sitiosCulturalesService.update(editing.id, form);
        setSitios((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await sitiosCulturalesService.create(form);
        setSitios((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo guardar el sitio cultural.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      await sitiosCulturalesService.softDelete(deletingItem.id);
      setSitios((prev) => prev.filter((s) => s.id !== deletingItem.id));
      setDeletingItem(null);
    } catch (err) {
      setErrorMsg(err.userMessage || 'No se pudo eliminar el sitio cultural.');
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const formDestinos = useMemo(() => {
    if (!form.viaje) return [];
    return destinos.filter((d) => Number(d.viaje) === Number(form.viaje));
  }, [destinos, form.viaje]);

  return (
    <MainLayout
      title="Sitios Culturales"
      breadcrumb="TravelMate · Patrimonio y Cultura"
      primaryAction={
        <button
          type="button"
          onClick={openCreate}
          disabled={viajes.length === 0}
          data-testid="create-sitio-button"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nuevo sitio cultural</span>
        </button>
      }
    >
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-r from-indigo-700 via-violet-700 to-indigo-900 text-white shadow-sm">
          <SafeImage
            src="/src/assets/images/travel_oaxaca_plaza_1795932149698.jpg"
            alt="Arquitectura y mercados culturales"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-indigo-950/85 via-indigo-900/65 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 p-6 sm:p-7">
            <p className="text-xs font-semibold text-indigo-200">
              Patrimonio, fiestas y gastronomía
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight">
              Descubre experiencias culturales auténticas y accesibles
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-indigo-100">
              Organiza tus visitas por categoría o incorpora planes gratuitos y mercados locales sugeridos.
            </p>
          </div>
        </div>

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
            aria-label="Filtrar sitios culturales por tipo"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-slate-100/80 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedTipo === 'todos'}
              onClick={() => setSelectedTipo('todos')}
              data-testid="filter-tipo-todos"
              className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                selectedTipo === 'todos'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos
            </button>
            {SITIO_CULTURAL_TIPOS.map((tipo) => (
              <button
                key={tipo.value}
                type="button"
                role="tab"
                aria-selected={selectedTipo === tipo.value}
                onClick={() => setSelectedTipo(tipo.value)}
                data-testid={`filter-tipo-${tipo.value}`}
                className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selectedTipo === tipo.value
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tipo.label}
              </button>
            ))}
          </div>

          <select
            value={selectedViajeId}
            onChange={(e) => setSelectedViajeId(e.target.value)}
            aria-label="Filtrar por viaje"
            data-testid="sitios-viaje-filter"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="todos">Todos los viajes</option>
            {viajes.map((v) => (
              <option key={v.id} value={String(v.id)}>
                {v.nombre}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <TableRowsSkeleton rows={4} />
        ) : filteredSitios.length === 0 ? (
          <EmptyState
            icon={Landmark}
            title="Sin sitios culturales en esta selección"
            description="Registra monumentos, festividades, gastronomía local o tradiciones vinculadas a tus viajes."
            actionLabel={viajes.length > 0 ? 'Agregar sitio cultural' : undefined}
            onAction={viajes.length > 0 ? openCreate : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredSitios.map((sitio) => {
              const trip = viajeMap.get(Number(sitio.viaje));
              const dest = sitio.destino
                ? destinoMap.get(Number(sitio.destino))
                : null;
              return (
                <article
                  key={sitio.id}
                  data-testid={`sitio-card-${sitio.id}`}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <StatusBadge value={sitio.tipo} type="cultural" />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(sitio)}
                          aria-label={`Editar ${sitio.nombre}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(sitio)}
                          aria-label={`Eliminar ${sitio.nombre}`}
                          data-testid={`delete-sitio-${sitio.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-slate-900">
                      {sitio.nombre}
                    </h3>
                    {sitio.descripcion && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {sitio.descripcion}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {trip?.nombre || `Viaje #${sitio.viaje}`}
                    </span>
                    {dest && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{dest.nombre}</span>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <EconomicRecommendations
          title="Sugerencias culturales gratuitas y económicas"
          subtitle="Ideas de patrimonio, gastronomía, fiestas y tradiciones para enriquecer tus viajes sin elevar tu presupuesto."
          items={SUGERENCIAS_CULTURALES}
          mode="cultural"
          onUseRecommendation={handleUseCulturalSuggestion}
          testId="cultural-recommendations"
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar sitio cultural' : 'Nuevo sitio cultural'}
        testId="sitio-form-modal"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sitio-viaje"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Viaje
              </label>
              <select
                id="sitio-viaje"
                value={form.viaje}
                onChange={(e) => {
                  setForm((p) => ({ ...p, viaje: e.target.value, destino: '' }));
                  setFieldErrors((p) => ({ ...p, viaje: '' }));
                }}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="">Selecciona un viaje</option>
                {viajes.map((v) => (
                  <option key={v.id} value={String(v.id)}>
                    {v.nombre}
                  </option>
                ))}
              </select>
              {fieldErrors.viaje && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.viaje}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="sitio-tipo"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Categoría cultural
              </label>
              <select
                id="sitio-tipo"
                value={form.tipo}
                onChange={(e) =>
                  setForm((p) => ({ ...p, tipo: e.target.value }))
                }
                data-testid="sitio-tipo-select"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {SITIO_CULTURAL_TIPOS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formDestinos.length > 0 && (
            <div>
              <label
                htmlFor="sitio-destino"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Destino asociado (opcional)
              </label>
              <select
                id="sitio-destino"
                value={form.destino}
                onChange={(e) =>
                  setForm((p) => ({ ...p, destino: e.target.value }))
                }
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="">Sin destino específico</option>
                {formDestinos.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="sitio-nombre"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nombre
            </label>
            <input
              id="sitio-nombre"
              type="text"
              value={form.nombre}
              onChange={(e) => {
                setForm((p) => ({ ...p, nombre: e.target.value }));
                setFieldErrors((p) => ({ ...p, nombre: '' }));
              }}
              placeholder="Ej. Templo Kinkaku-ji"
              data-testid="sitio-nombre-input"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {fieldErrors.nombre && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.nombre}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="sitio-descripcion"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Descripción
            </label>
            <textarea
              id="sitio-descripcion"
              rows={3}
              value={form.descripcion}
              onChange={(e) =>
                setForm((p) => ({ ...p, descripcion: e.target.value }))
              }
              placeholder="Contexto histórico, horarios recomendados o platos imperdibles..."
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
              data-testid="sitio-form-submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSaving ? 'Guardando...' : 'Guardar sitio'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar sitio cultural"
        description={`¿Deseas archivar "${deletingItem?.nombre}" mediante borrado lógico?`}
        confirmLabel="Eliminar sitio"
        isLoading={isDeleting}
      />
    </MainLayout>
  );
}
