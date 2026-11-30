import { AuthProvider } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <AppRouter />
      </CurrencyProvider>
    </AuthProvider>
  );
}