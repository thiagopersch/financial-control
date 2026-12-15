/**
 * Regras puras da listagem de transações quando a paginação e os totais vêm do
 * banco (ver `getTransactionsPage`).
 */
import type { SortDirection } from '@/lib/utils/sort';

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

export interface StatusSegment {
  status: 'OVERDUE' | 'PENDING' | 'PAID';
  skip: number;
  take: number;
}

const TYPE_ORDER = ['EXPENSE', 'INCOME', 'TRANSFER'] as const;
const STATUS_ORDER = ['OVERDUE', 'PENDING', 'PAID'] as const;

/** Trechos consecutivos (com seus tamanhos) que caem na janela `skip`/`take`. */
function sliceSegments<T extends object>(
  buckets: readonly { segment: T; size: number }[],
  skip: number,
  take: number,
) {
  const segments: (T & { skip: number; take: number })[] = [];
  let offset = skip;
  let remaining = take;

  for (const { segment, size } of buckets) {
    if (remaining <= 0) break;
    if (offset >= size) {
      offset -= size;
      continue;
    }
    const slice = Math.min(remaining, size - offset);
    segments.push({ ...segment, skip: offset, take: slice });
    remaining -= slice;
    offset = 0;
  }

  return segments;
}

function countWhere(
  groups: readonly TransactionGroup[],
  matches: (group: TransactionGroup) => boolean,
) {
  return groups.filter(matches).reduce((sum, g) => sum + g.count, 0);
}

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
  const buckets = [false, true].flatMap((paid) =>
    TYPE_ORDER.map((type) => ({
      segment: { type, paid },
      size: countWhere(groups, (g) => g.type === type && (g.status === 'PAID') === paid),
    })),
  );
  return sliceSegments(buckets, skip, take);
}

/**
 * Ordenação pela coluna Status: ascendente = atrasada → pendente → paga. O enum
 * do banco tem outra ordem, então também se pagina por trechos.
 */
export function planStatusPage(
  groups: readonly TransactionGroup[],
  skip: number,
  take: number,
  direction: SortDirection,
): StatusSegment[] {
  const statuses = direction === 'asc' ? STATUS_ORDER : [...STATUS_ORDER].reverse();
  const buckets = statuses.map((status) => ({
    segment: { status },
    size: countWhere(groups, (g) => g.status === status),
  }));
  return sliceSegments(buckets, skip, take);
}
