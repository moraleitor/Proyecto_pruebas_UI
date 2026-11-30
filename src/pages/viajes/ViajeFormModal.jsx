import { useEffect, useState } from 'react';
import AlertBanner from '../../components/common/AlertBanner';
import Modal from '../../components/common/Modal';
import { VIAJE_ESTADOS } from '../../utils/constants';
import { validateViajeForm } from '../../utils/validators';

const INITIAL_FORM = {
  nombre: '',
  fecha_inicio: '',
  fecha_fin: '',
  presupuesto: '',
  estado: 'planeado',
  descripcion: '',
  imagen: '',
};

export default function ViajeFormModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  isSaving = false,
}) {
  const isEditing = Boolean(initialData?.id);
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        nombre: initialData.nombre || '',
        fecha_inicio: initialData.fecha_inicio || '',
        fecha_fin: initialData.fecha_fin || '',
        presupuesto: initialData.presupuesto ?? '',
        estado: initialData.estado || 'planeado',
        descripcion: initialData.descripcion || '',
        imagen: initialData.imagen || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setFieldErrors({});
    setServerError('');
  }, [isOpen, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateViajeForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      await onSave({
        nombre: form.nombre.trim(),
        fecha_inicio: form.fecha_inicio,
        fecha_fin: form.fecha_fin,
        presupuesto: Number(form.presupuesto),
        estado: form.estado,
        descripcion: form.descripcion.trim(),
        ...(form.imagen ? { imagen: form.imagen } : {}),
      });
    } catch (err) {
      setServerError(
        err.userMessage || 'No se pudo guardar el viaje. Intenta nuevamente.'
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar viaje' : 'Nuevo viaje'}
      subtitle={
        isEditing
          ? 'Actualiza las fechas, presupuesto o estado del viaje.'
          : 'Define los datos principales para empezar a organizar tu itinerario.'
      }
      testId="viaje-form-modal"
    >
      {serverError && (
        <AlertBanner
          variant="error"
          message={serverError}
          testId="viaje-form-server-error"
          className="mb-4"
        />
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        data-testid="viaje-form"
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="viaje-nombre"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Nombre del viaje
          </label>
          <input
            id="viaje-nombre"
            name="nombre"
            type="text"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej. Ruta cultural por Lisboa"
            data-testid="viaje-nombre-input"
            aria-invalid={Boolean(fieldErrors.nombre)}
            className={`w-full rounded-2xl border bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
              fieldErrors.nombre
                ? 'border-rose-300 focus:ring-rose-200'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          />
          {fieldErrors.nombre && (
            <p
              role="alert"
              data-testid="viaje-nombre-error"
              className="mt-1 text-xs font-medium text-rose-600"
            >
              {fieldErrors.nombre}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="viaje-fecha-inicio"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Fecha de inicio
            </label>
            <input
              id="viaje-fecha-inicio"
              name="fecha_inicio"
              type="date"
              value={form.fecha_inicio}
              onChange={handleChange}
              data-testid="viaje-fecha-inicio-input"
              aria-invalid={Boolean(fieldErrors.fecha_inicio)}
              className={`w-full rounded-2xl border bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 ${
                fieldErrors.fecha_inicio
                  ? 'border-rose-300 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />
            {fieldErrors.fecha_inicio && (
              <p
                role="alert"
                data-testid="viaje-fecha-inicio-error"
                className="mt-1 text-xs font-medium text-rose-600"
              >
                {fieldErrors.fecha_inicio}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="viaje-fecha-fin"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Fecha de fin
            </label>
            <input
              id="viaje-fecha-fin"
              name="fecha_fin"
              type="date"
              value={form.fecha_fin}
              onChange={handleChange}
              data-testid="viaje-fecha-fin-input"
              aria-invalid={Boolean(fieldErrors.fecha_fin)}
              className={`w-full rounded-2xl border bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 ${
                fieldErrors.fecha_fin
                  ? 'border-rose-300 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />
            {fieldErrors.fecha_fin && (
              <p
                role="alert"
                data-testid="viaje-fecha-fin-error"
                className="mt-1 text-xs font-medium text-rose-600"
              >
                {fieldErrors.fecha_fin}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="viaje-presupuesto"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Presupuesto total (USD)
            </label>
            <input
              id="viaje-presupuesto"
              name="presupuesto"
              type="number"
              min="1"
              step="0.01"
              value={form.presupuesto}
              onChange={handleChange}
              placeholder="2500"
              data-testid="viaje-presupuesto-input"
              aria-invalid={Boolean(fieldErrors.presupuesto)}
              className={`w-full rounded-2xl border bg-slate-50/70 px-4 py-2.5 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                fieldErrors.presupuesto
                  ? 'border-rose-300 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />
            {fieldErrors.presupuesto && (
              <p
                role="alert"
                data-testid="viaje-presupuesto-error"
                className="mt-1 text-xs font-medium text-rose-600"
              >
                {fieldErrors.presupuesto}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="viaje-estado"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Estado del viaje
            </label>
            <select
              id="viaje-estado"
              name="estado"
              value={form.estado}
              onChange={handleChange}
              data-testid="viaje-estado-select"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {VIAJE_ESTADOS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="viaje-descripcion"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Descripción breve (opcional)
          </label>
          <textarea
            id="viaje-descripcion"
            name="descripcion"
            rows={3}
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Notas generales sobre la ruta, acompañantes o propósito del viaje..."
            data-testid="viaje-descripcion-input"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            data-testid="viaje-form-cancel"
            className="whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSaving}
            data-testid="viaje-form-submit"
            className="whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
          >
            {isSaving
              ? 'Guardando...'
              : isEditing
                ? 'Guardar cambios'
                : 'Crear viaje'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
