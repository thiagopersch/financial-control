type DebtValues = { initialValue: number; currentValue: number };

/**
 * Progresso exibido de uma dívida. Os valores vêm do recálculo a partir das
 * parcelas (`recalculateDebtTotals`); ainda assim os limites protegem a UI de
 * dados inconsistentes (ex.: pago acima do total → nunca mais de 100%).
 */
export function getDebtProgress({ initialValue, currentValue }: DebtValues) {
  const remaining = Math.max(currentValue, 0);
  const paid = Math.max(initialValue - currentValue, 0);
  const percentage = initialValue > 0 ? Math.min(Math.max((paid / initialValue) * 100, 0), 100) : 0;

  return { paid, remaining, percentage };
}

/** Ordem da tela de dívidas: maior porcentagem paga primeiro, empate por nome. */
export function compareDebtsByProgress<T extends DebtValues & { name: string }>(a: T, b: T) {
  return (
    getDebtProgress(b).percentage - getDebtProgress(a).percentage ||
    a.name.localeCompare(b.name, 'pt-BR')
  );
}
