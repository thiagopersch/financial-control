/** Agregações dos relatórios: o banco soma, o JavaScript só monta a resposta. */
import prisma from '@/lib/prisma';
import { type Prisma, type TransactionType } from '@prisma/client';

export interface DateRange {
  start: Date;
  end: Date;
}

export type ExpenseDimension = 'category' | 'account' | 'costCenter';

export interface NamedTotal {
  id: string | null;
  name: string;
  color: string | null;
  value: number;
}

function inRange(workspaceId: string, { start, end }: DateRange): Prisma.TransactionWhereInput {
  return { workspaceId, date: { gte: start, lte: end } };
}

/** Receitas, despesas e quantidade de lançamentos do período. */
export async function getTotalsByType(workspaceId: string, range: DateRange) {
  const groups = await prisma.transaction.groupBy({
    by: ['type'],
    where: inRange(workspaceId, range),
    _sum: { amount: true },
    _count: { _all: true },
  });
  const sum = (type: TransactionType) =>
    Number(groups.find((group) => group.type === type)?._sum.amount ?? 0);

  return {
    income: sum('INCOME'),
    expense: sum('EXPENSE'),
    count: groups.reduce((total, group) => total + group._count._all, 0),
  };
}

async function findNames(dimension: ExpenseDimension, ids: string[]) {
  const args = { where: { id: { in: ids } }, select: { id: true, name: true, color: true } };
  if (dimension === 'category') return prisma.category.findMany(args);
  if (dimension === 'account') return prisma.account.findMany(args);
  return prisma.costCenter.findMany(args);
}

/** Soma por categoria, conta ou centro de custo, da maior para a menor. */
export async function getTotalsByDimension(
  workspaceId: string,
  range: DateRange,
  type: TransactionType,
  dimension: ExpenseDimension,
  emptyName: string,
): Promise<NamedTotal[]> {
  const key = `${dimension}Id` as const;
  const groups = await prisma.transaction.groupBy({
    by: [key],
    where: { ...inRange(workspaceId, range), type },
    _sum: { amount: true },
  });
  const ids = groups.map((group) => group[key]).filter((id): id is string => !!id);
  const names = new Map((await findNames(dimension, ids)).map((row) => [row.id, row]));

  return groups
    .map((group) => {
      const id = group[key] ?? null;
      const row = id ? names.get(id) : undefined;
      return {
        id,
        name: row?.name ?? emptyName,
        color: row?.color ?? null,
        value: Number(group._sum.amount ?? 0),
      };
    })
    .sort((a, b) => b.value - a.value);
}

/** Junta registros homônimos (ex.: categorias de receita e despesa com o mesmo nome). */
export function mergeByName(totals: readonly NamedTotal[]): NamedTotal[] {
  const byName = new Map<string, NamedTotal>();
  for (const total of totals) {
    const current = byName.get(total.name);
    if (current) current.value += total.value;
    else byName.set(total.name, { ...total });
  }
  return [...byName.values()].sort((a, b) => b.value - a.value);
}

/** Soma por mês (`AAAA-MM`) e tipo; `groupBy` do Prisma não agrupa por mês. */
export async function getMonthlyTotals(workspaceId: string, { start, end }: DateRange) {
  // A coluna guarda UTC; o mês é o do fuso do servidor, o mesmo do restante do app.
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const rows = await prisma.$queryRaw<{ month: string; type: string; total: number }[]>`
    SELECT to_char(("date" AT TIME ZONE 'UTC') AT TIME ZONE ${timeZone}, 'YYYY-MM') AS month,
           "type"::text AS type,
           SUM("amount")::float8 AS total
    FROM "Transaction"
    WHERE "workspaceId" = ${workspaceId} AND "date" >= ${start} AND "date" <= ${end}
    GROUP BY 1, 2
  `;
  const totals = new Map(rows.map((row) => [`${row.month}:${row.type}`, row.total]));
  return (month: string, type: TransactionType) => totals.get(`${month}:${type}`) ?? 0;
}

/** Média por lançamento e valor do lançamento mais recente de cada categoria de despesa. */
export async function getExpenseCategoryStats(workspaceId: string, { start, end }: DateRange) {
  return prisma.$queryRaw<{ category: string; average: number; last: number }[]>`
    SELECT c."name" AS category,
           AVG(t."amount")::float8 AS average,
           (array_agg(t."amount" ORDER BY t."date" DESC))[1]::float8 AS last
    FROM "Transaction" t
    JOIN "Category" c ON c."id" = t."categoryId"
    WHERE t."workspaceId" = ${workspaceId} AND t."type" = 'EXPENSE'
      AND t."date" >= ${start} AND t."date" <= ${end}
    GROUP BY c."name"
  `;
}
