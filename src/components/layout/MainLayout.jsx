import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Coins,
  Compass,
  Landmark,
  LogOut,
  MapPin,
  Menu,
  Plane,
  StickyNote,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { DEFAULT_USER_AVATAR } from '../../utils/constants';
import { SUPPORTED_CURRENCIES } from '../../utils/formatters';

const NAV_ITEMS = [
  { to: '/viajes', label: 'Viajes', icon: Plane, testId: 'nav-viajes' },
  { to: '/destinos', label: 'Destinos', icon: MapPin, testId: 'nav-destinos' },
  {
    to: '/actividades',
    label: 'Actividades',
    icon: CalendarDays,
    testId: 'nav-actividades',
  },
  { to: '/gastos', label: 'Gastos', icon: Wallet, testId: 'nav-gastos' },
  {
    to: '/sitios-culturales',
    label: 'Sitios Culturales',
    icon: Landmark,
    testId: 'nav-sitios-culturales',
  },
  { to: '/notas', label: 'Notas y Pendientes', icon: StickyNote, testId: 'nav-notas' },
];

export default function MainLayout({
  title,
  breadcrumb,
  primaryAction,
  children,
}) {
  const { user, logout } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const renderNavLinks = (onItemClick) => (
    <nav className="space-y-1 px-3" aria-label="Navegación principal">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onItemClick}
            data-testid={item.testId}
            className={({ isActive }) =>
              `flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700'
              }`
            }
          >
            <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50/60 via-slate-50 to-purple-50/60 text-slate-900">
      <div className="flex min-h-screen">
        {/* Sidebar Desktop */}
        <aside
          data-testid="sidebar-desktop"
          className="hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex"
        >
          <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-6">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              TravelMate
            </span>
          </div>

          <div className="flex-1 overflow-y-auto py-5">
            {renderNavLinks(undefined)}
          </div>

          <div className="border-t border-slate-100 p-4">
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
              <img
                src={user?.avatar || DEFAULT_USER_AVATAR}
                alt={user?.nombre || 'Perfil de viajero'}
                referrerPolicy="no-referrer"
                className="h-10 w-10 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p
                  data-testid="user-display-name"
                  className="truncate text-sm font-semibold text-slate-900"
                >
                  {user?.nombre || user?.username || 'Viajero'}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email || user?.username}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              data-testid="logout-button"
              className="mt-2.5 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            data-testid="mobile-drawer"
          >
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
              <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-lg font-bold tracking-tight text-slate-900">
                    TravelMate
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Cerrar menú"
                  className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-5">
                {renderNavLinks(() => setMobileMenuOpen(false))}
              </div>

              <div className="border-t border-slate-100 p-4">
                <button
                  type="button"
                  onClick={handleLogout}
                  data-testid="mobile-logout-button"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú"
                data-testid="mobile-menu-toggle"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                {breadcrumb && (
                  <p className="truncate text-xs font-medium text-slate-500">
                    {breadcrumb}
                  </p>
                )}
                <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                  {title}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5">
                <Coins
                  className="h-4 w-4 shrink-0 text-indigo-600"
                  aria-hidden="true"
                />
                <label htmlFor="header-select-moneda" className="sr-only">
                  Moneda de visualización aproximada
                </label>
                <select
                  id="header-select-moneda"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  data-testid="select-moneda"
                  aria-label="Moneda de visualización aproximada"
                  className="cursor-pointer bg-transparent text-xs font-semibold text-slate-700 focus:outline-none sm:text-sm"
                >
                  {SUPPORTED_CURRENCIES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.code}
                    </option>
                  ))}
                </select>
              </div>

              {primaryAction && <div className="shrink-0">{primaryAction}</div>}
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
