import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import { useAuth } from '../../context/AuthContext';
import { validateRegisterForm } from '../../utils/validators';

export default function RegisterPage() {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');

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
    const errors = validateRegisterForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      await register(form);
      navigate('/viajes', { replace: true });
    } catch (err) {
      setServerError(
        err.userMessage || 'No fue posible completar el registro.'
      );
    }
  };

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-12">
      {/* Panel visual */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-indigo-900 p-12 text-white lg:col-span-7 lg:flex lg:flex-col lg:justify-between">
        <img
          src="/src/assets/images/travel_amalfi_coast_1795931233228.jpg"
          alt="Costa Amalfitana"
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
            Tu bitácora digital para cada aventura alrededor del mundo.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-indigo-100">
            Crea tu cuenta en segundos para organizar múltiples viajes, asignar presupuestos, registrar coordenadas de destinos y mantener tus pendientes bajo control.
          </p>
        </div>

        <p className="relative z-10 text-xs text-indigo-200">
          TravelMate · Registro seguro con JWT
        </p>
      </div>

      {/* Formulario */}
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
                Crear cuenta
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                Completa tus datos para comenzar a planificar tus viajes.
              </p>
            </div>

            {serverError && (
              <AlertBanner
                variant="error"
                message={serverError}
                testId="register-server-error"
                className="mb-5"
              />
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              data-testid="register-form"
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="register-nombre"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Nombre completo
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="register-nombre"
                    name="nombre"
                    type="text"
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Ej. Camila Vega"
                    data-testid="register-nombre-input"
                    aria-invalid={Boolean(fieldErrors.nombre)}
                    className={`w-full rounded-2xl border bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.nombre
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                </div>
                {fieldErrors.nombre && (
                  <p
                    role="alert"
                    data-testid="register-nombre-error"
                    className="mt-1 text-xs font-medium text-rose-600"
                  >
                    {fieldErrors.nombre}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-username"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Nombre de usuario
                </label>
                <input
                  id="register-username"
                  name="username"
                  type="text"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="camila.vega"
                  data-testid="register-username-input"
                  aria-invalid={Boolean(fieldErrors.username)}
                  className={`w-full rounded-2xl border bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                    fieldErrors.username
                      ? 'border-rose-300 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                  }`}
                />
                {fieldErrors.username && (
                  <p
                    role="alert"
                    data-testid="register-username-error"
                    className="mt-1 text-xs font-medium text-rose-600"
                  >
                    {fieldErrors.username}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="camila@correo.com"
                    data-testid="register-email-input"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className={`w-full rounded-2xl border bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.email
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p
                    role="alert"
                    data-testid="register-email-error"
                    className="mt-1 text-xs font-medium text-rose-600"
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="register-password"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Contraseña
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="register-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Mín. 6 caracteres"
                      data-testid="register-password-input"
                      aria-invalid={Boolean(fieldErrors.password)}
                      className={`w-full rounded-2xl border bg-slate-50/70 py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p
                      role="alert"
                      data-testid="register-password-error"
                      className="mt-1 text-xs font-medium text-rose-600"
                    >
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="register-confirm"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Confirmar contraseña
                  </label>
                  <input
                    id="register-confirm"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repite contraseña"
                    data-testid="register-confirm-input"
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    className={`w-full rounded-2xl border bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.confirmPassword
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                  {fieldErrors.confirmPassword && (
                    <p
                      role="alert"
                      data-testid="register-confirm-error"
                      className="mt-1 text-xs font-medium text-rose-600"
                    >
                      {fieldErrors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                data-testid="register-submit-button"
                className="mt-2 w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
              >
                {isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              ¿Ya tienes una cuenta?{' '}
              <Link
                to="/login"
                data-testid="go-to-login"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Inicia sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
