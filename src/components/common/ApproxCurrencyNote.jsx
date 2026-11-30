import { useCurrency } from '../../context/CurrencyContext';
import { formatearEquivalenteAproximado } from '../../utils/formatters';

export default function ApproxCurrencyNote({
  amountUsd,
  className = '',
  testId,
}) {
  const { currency, isConverted } = useCurrency();
  if (!isConverted) return null;

  const text = formatearEquivalenteAproximado(amountUsd, currency);
  if (!text) return null;

  return (
    <span
      data-testid={testId}
      title="Conversión aproximada referencial; el monto oficial guardado permanece en USD."
      className={`block font-mono text-[11px] font-medium tabular-nums text-indigo-700/90 ${className}`}
    >
      {text}
    </span>
  );
}
