import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { SUPPORTED_CURRENCIES } from '../utils/formatters';

const CURRENCY_STORAGE_KEY = 'travelmate_display_currency';

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => {
    const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (saved && SUPPORTED_CURRENCIES.some((c) => c.code === saved)) {
      return saved;
    }
    return 'USD';
  });

  const setCurrency = useCallback((nextCurrency) => {
    const valid = SUPPORTED_CURRENCIES.some((c) => c.code === nextCurrency)
      ? nextCurrency
      : 'USD';
    localStorage.setItem(CURRENCY_STORAGE_KEY, valid);
    setCurrencyState(valid);
  }, []);

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      isConverted: currency !== 'USD',
    }),
    [currency, setCurrency]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error(
      'useCurrency debe utilizarse dentro de un CurrencyProvider.'
    );
  }
  return context;
}
