import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import { useAuth } from '../../context/AuthContext';
import { validateLoginForm } from '../../utils/validators';

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    identifier: '',
    password: '',
    rememberMe: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleFillDemo = () => {
    setForm({
      identifier: 'viajero@travelmate.app',
      password: 'travelmate123',
      rememberMe: true,
    });
    setFieldErrors({});
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateLoginForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      await login({
        identifier: form.identifier,
        password: form.password,
      });
      navigate('/viajes', { replace: true });
    } catch (err) {
      setServerError(
        err.userMessage ||
          'No se pudo iniciar sesión. Verifica tus credenciales.'
      );
    }
  };

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-12">
      {/* Panel visual inspirado en Travo */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-indigo-900 p-12 text-white lg:col-span-7 lg:flex lg:flex-col lg:justify-between">
        <img
          src="/src/assets/images/travel_hero_kyoto_1795931232744.jpg"
          alt="Atardecer en Kioto"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-indigo-950/90 via-indigo-900/55 to-violet-800/70"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
            <Compass className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <span className="text-2xl font-bold tracking-tight">TravelMate</span>
        </div>

        <div className="relative z-10 max-w-xl">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-balance">
            Planifica cada ruta, controla tu presupuesto y disfruta sin contratiempos.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-indigo-100">
            Centraliza destinos con coordenadas, itinerarios por fecha, control de gastos con alertas tempranas, sitios culturales y notas de viaje en un espacio ordenado.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-sm">
            <div>
              <p className="font-semibold text-white">Itinerario claro</p>
              <p className="mt-1 text-xs text-indigo-200">
                Actividades validadas dentro de tus fechas de viaje.
              </p>
            </div>
            <div>
              <p className="font-semibold text-white">Alerta al 80 %</p>
              <p className="mt-1 text-xs text-indigo-200">
                Monitoreo del gasto aprobado y promedio diario.
              </p>
            </div>
            <div>
              <p className="font-semibold text-white">Cultura y notas</p>
              <p className="mt-1 text-xs text-indigo-200">
                Patrimonio, gastronomía y pendientes por destino.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-indigo-200">
          TravelMate · Gestión integral de viajes
        </p>
      </div>

      {/* Formulario de acceso */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-5 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              TravelMate
            </span>
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm sm:p-9">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Iniciar sesión
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                Ingresa a tu cuenta para gestionar tus próximos viajes.
              </p>
            </div>

            {serverError && (
              <AlertBanner
                variant="error"
                message={serverError}
                testId="login-server-error"
                className="mb-5"
              />
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              data-testid="login-form"
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="login-identifier"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Correo o usuario
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    value={form.identifier}
                    onChange={handleChange}
                    placeholder="viajero@travelmate.app"
                    data-testid="login-identifier-input"
                    aria-invalid={Boolean(fieldErrors.identifier)}
                    className={`w-full rounded-2xl border bg-slate-50/70 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.identifier
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                </div>
                {fieldErrors.identifier && (
                  <p
                    role="alert"
                    data-testid="login-identifier-error"
                    className="mt-1.5 text-xs font-medium text-rose-600"
                  >
                    {fieldErrors.identifier}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Ingresa tu contraseña"
                    data-testid="login-password-input"
                    aria-invalid={Boolean(fieldErrors.password)}
                    className={`w-full rounded-2xl border bg-slate-50/70 py-3 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.password
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4.5 w-4.5" />
                    ) : (
                      <Eye className="h-4.5 w-4.5" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p
                    role="alert"
                    data-testid="login-password-error"
                    className="mt-1.5 text-xs font-medium text-rose-600"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={form.rememberMe}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Mantener sesión activa</span>
                </label>

                <button
                  type="button"
                  onClick={handleFillDemo}
                  data-testid="login-fill-demo"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cargar cuenta demo</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                data-testid="login-submit-button"
                className="mt-2 w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
              >
                {isLoading ? 'Verificando...' : 'Iniciar sesión'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              ¿Aún no tienes cuenta?{' '}
              <Link
                to="/register"
                data-testid="go-to-register"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
