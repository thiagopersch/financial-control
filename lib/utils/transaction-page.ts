/**
 * Regras puras da listagem de transações quando a paginação e os totais vêm do
 * banco (ver `getTransactionsPage`).
 */

/** Linha de um `groupBy` por tipo e status. */
export interface TransactionGroup {
  type: string;
  status: string;
  count: number;
  amount: number;
}

export interface TransactionSegment {
  type: 'EXPENSE' | 'INCOME' | 'TRANSFER';
  paid: boolean;
  skip: number;
  take: number;
}

const TYPE_ORDER = ['EXPENSE', 'INCOME', 'TRANSFER'] as const;

/**
 * A ordem padrão começa por "não pagas primeiro" e "despesa → receita →
 * transferência", que o `orderBy` não expressa. Com a contagem de cada grupo dá
 * para saber quais trechos caem na página e buscar só eles, já ordenados.
 */
export function planDefaultPage(
  groups: readonly TransactionGroup[],
  skip: number,
  take: number,
): TransactionSegment[] {
  const segments: TransactionSegment[] = [];
  let offset = skip;
  let remaining = take;

  for (const paid of [false, true]) {
    for (const type of TYPE_ORDER) {
      if (remaining <= 0) return segments;
      const size = groups
        .filter((g) => g.type === type && (g.status === 'PAID') === paid)
        .reduce((sum, g) => sum + g.count, 0);
      if (offset >= size) {
        offset -= size;
        continue;
      }
      const slice = Math.min(remaining, size - offset);
      segments.push({ type, paid, skip: offset, take: slice });
      remaining -= slice;
      offset = 0;
    }
  }

  return segments;
}
