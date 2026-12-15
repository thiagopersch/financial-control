import { compareDebtsByProgress } from '@/lib/utils/debt-progress';
import { compareTransactionsDefault } from '@/lib/utils/transaction-order';
import { planDefaultPage, planStatusPage } from '@/lib/utils/transaction-page';
import { describe, expect, it } from 'vitest';

const TYPES = ['EXPENSE', 'INCOME', 'TRANSFER'];
const STATUSES = ['PAID', 'PENDING', 'OVERDUE'];
const SUPPLIERS = [{ name: 'Bravo' }, { name: 'alfa' }, null, { name: 'Charlie' }];

const items = Array.from({ length: 97 }, (_, i) => ({
  id: i,
  type: TYPES[(i * 7) % 3],
  status: STATUSES[(i * 5) % 3],
  supplier: SUPPLIERS[i % 4],
  // Valores distintos: os desempates seguintes têm teste próprio no comparador.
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

const PAGE_SIZE = 15;
const pages = Array.from({ length: Math.ceil(items.length / PAGE_SIZE) }, (_, page) => page);

describe('planDefaultPage', () => {
  it('monta cada página igual à ordenação em memória', () => {
    const expected = [...items].sort(compareTransactionsDefault).map((i) => i.id);

    for (const page of pages) {
      const ids = planDefaultPage(groups, page * PAGE_SIZE, PAGE_SIZE).flatMap((segment) =>
        items
          .filter((i) => i.type === segment.type && (i.status === 'PAID') === segment.paid)
          .sort(compareTransactionsDefault)
          .slice(segment.skip, segment.skip + segment.take)
          .map((i) => i.id),
      );
      expect(ids).toEqual(expected.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
    }
  });

  it('não busca nada além do fim', () => {
    expect(planDefaultPage(groups, 1000, 15)).toEqual([]);
  });
});

describe('planStatusPage', () => {
  it.each([
    ['asc' as const, ['OVERDUE', 'PENDING', 'PAID']],
    ['desc' as const, ['PAID', 'PENDING', 'OVERDUE']],
  ])('pagina por status em ordem %s', (direction, order) => {
    const statuses = pages.flatMap((page) =>
      planStatusPage(groups, page * PAGE_SIZE, PAGE_SIZE, direction).flatMap((segment) =>
        Array<string>(segment.take).fill(segment.status),
      ),
    );
    expect(statuses).toEqual(
      order.flatMap((status) => items.filter((i) => i.status === status).map(() => status)),
    );
  });
});

describe('compareTransactionsDefault', () => {
  const base = { ...items[0], type: 'EXPENSE', status: 'PENDING', amount: 10 };
  const row = (id: string, override: Partial<Omit<typeof base, 'id'>>) => ({
    ...base,
    ...override,
    id,
  });

  it('ordena por fornecedor, valor e status, com pagas por último', () => {
    const sorted = [
      row('paga', { status: 'PAID', supplier: { name: 'alfa' } }),
      row('sem-fornecedor', { supplier: null, amount: 999 }),
      row('bravo', { supplier: { name: 'Bravo' }, amount: 999 }),
      row('alfa-pendente', { supplier: { name: 'alfa' } }),
      row('alfa-maior', { supplier: { name: 'alfa' }, amount: 20 }),
      row('alfa-atrasada', { supplier: { name: 'alfa' }, status: 'OVERDUE' }),
    ].sort(compareTransactionsDefault);

    expect(sorted.map((t) => t.id)).toEqual([
      'alfa-maior',
      'alfa-atrasada',
      'alfa-pendente',
      'bravo',
      'sem-fornecedor',
      'paga',
    ]);
  });
});

describe('compareDebtsByProgress', () => {
  it('ordena da maior para a menor porcentagem paga, empate por nome', () => {
    const sorted = [
      { name: 'nada pago', initialValue: 100, currentValue: 100 },
      { name: 'b metade', initialValue: 100, currentValue: 50 },
      { name: 'quitada', initialValue: 100, currentValue: 0 },
      { name: 'a metade', initialValue: 1000, currentValue: 500 },
    ].sort(compareDebtsByProgress);

    expect(sorted.map((d) => d.name)).toEqual(['quitada', 'a metade', 'b metade', 'nada pago']);
  });
});
