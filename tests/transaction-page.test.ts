import { compareTransactionsDefault } from '@/lib/utils/transaction-order';
import { planDefaultPage } from '@/lib/utils/transaction-page';
import { describe, expect, it } from 'vitest';

const TYPES = ['EXPENSE', 'INCOME', 'TRANSFER'];
const STATUSES = ['PAID', 'PENDING', 'OVERDUE'];

const items = Array.from({ length: 97 }, (_, i) => ({
  id: i,
  type: TYPES[(i * 7) % 3],
  status: STATUSES[(i * 5) % 3],
  // Valores distintos: o desempate por data tem teste próprio no comparador.
  amount: (i * 37) % 101,
  date: new Date(2026, 0, 1 + (i % 28)),
  dueDate: null,
  competence: new Date(Date.UTC(2026, 0, 1)),
}));

const groups = TYPES.flatMap((type) =>
  STATUSES.map((status) => ({
    type,
    status,
    count: items.filter((i) => i.type === type && i.status === status).length,
    amount: 0,
  })),
);

describe('planDefaultPage', () => {
  it('monta cada página igual à ordenação em memória', () => {
    const expected = [...items].sort(compareTransactionsDefault).map((i) => i.id);
    const pageSize = 15;

    for (let page = 0; page * pageSize < items.length; page++) {
      const ids = planDefaultPage(groups, page * pageSize, pageSize).flatMap((segment) =>
        items
          .filter((i) => i.type === segment.type && (i.status === 'PAID') === segment.paid)
          .sort((a, b) => b.amount - a.amount)
          .slice(segment.skip, segment.skip + segment.take)
          .map((i) => i.id),
      );
      expect(ids).toEqual(expected.slice(page * pageSize, (page + 1) * pageSize));
    }
  });

  it('não busca nada além do fim', () => {
    expect(planDefaultPage(groups, 1000, 15)).toEqual([]);
  });
});
