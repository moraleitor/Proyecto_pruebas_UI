import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ActividadesPage from '../pages/actividades/ActividadesPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import DestinosPage from '../pages/destinos/DestinosPage';
import GastosPage from '../pages/gastos/GastosPage';
import NotasPage from '../pages/notas/NotasPage';
import SitiosCulturalesPage from '../pages/sitios_culturales/SitiosCulturalesPage';
import ViajeDetailPage from '../pages/viajes/ViajeDetailPage';
import ViajesPage from '../pages/viajes/ViajesPage';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/viajes" replace />;
  }
  return children;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          }
        />

        <Route
          path="/viajes"
          element={
            <PrivateRoute>
              <ViajesPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/viajes/:id"
          element={
            <PrivateRoute>
              <ViajeDetailPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/destinos"
          element={
            <PrivateRoute>
              <DestinosPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/actividades"
          element={
            <PrivateRoute>
              <ActividadesPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/gastos"
          element={
            <PrivateRoute>
              <GastosPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/sitios-culturales"
          element={
            <PrivateRoute>
              <SitiosCulturalesPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/notas"
          element={
            <PrivateRoute>
              <NotasPage />
            </PrivateRoute>
          }
        />

        <Route path="/" element={<Navigate to="/viajes" replace />} />
        <Route path="*" element={<Navigate to="/viajes" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
