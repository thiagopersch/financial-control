import { type NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getTotalsByDimension, getTotalsByType, mergeByName } from '@/lib/queries/analytics';
import { startOfMonth, endOfMonth, subMonths, startOfYear, endOfYear, subYears } from 'date-fns';

const DIMENSIONS = {
  category: { dimension: 'category', emptyName: 'Sem categoria' },
  account: { dimension: 'account', emptyName: 'Sem conta' },
  cost_center: { dimension: 'costCenter', emptyName: 'Sem centro' },
} as const;

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'month';

    const now = new Date();
    let currentStart: Date;
    let currentEnd: Date;
    let previousStart: Date;
    let previousEnd: Date;

    if (type === 'year') {
      currentStart = startOfYear(now);
      currentEnd = endOfYear(now);
      previousStart = startOfYear(subYears(now, 1));
      previousEnd = endOfYear(subYears(now, 1));
    } else if (type === 'account' || type === 'cost_center') {
      currentStart = startOfMonth(now);
      currentEnd = endOfMonth(now);
      previousStart = startOfMonth(subMonths(now, 1));
      previousEnd = endOfMonth(subMonths(now, 1));
    } else {
      currentStart = startOfMonth(now);
      currentEnd = endOfMonth(now);
      previousStart = startOfMonth(subMonths(now, 1));
      previousEnd = endOfMonth(subMonths(now, 1));
    }

    const workspaceId = session.user.workspaceId;
    const current = { start: currentStart, end: currentEnd };
    const previous = { start: previousStart, end: previousEnd };
    const [currentTotals, previousTotals] = await Promise.all([
      getTotalsByType(workspaceId, current),
      getTotalsByType(workspaceId, previous),
    ]);

    const incomeChange =
      previousTotals.income > 0
        ? ((currentTotals.income - previousTotals.income) / previousTotals.income) * 100
        : 0;

    const expenseChange =
      previousTotals.expense > 0
        ? ((currentTotals.expense - previousTotals.expense) / previousTotals.expense) * 100
        : 0;

    const netChange =
      previousTotals.income - previousTotals.expense !== 0
        ? ((currentTotals.income -
            currentTotals.expense -
            (previousTotals.income - previousTotals.expense)) /
            Math.abs(previousTotals.income - previousTotals.expense)) *
          100
        : 0;

    let chartData: { label: string; current: number; previous: number }[] = [];

    if (type === 'month' || type === 'year') {
      chartData = [
        {
          label: 'Receitas',
          current: currentTotals.income,
          previous: previousTotals.income,
        },
        {
          label: 'Despesas',
          current: currentTotals.expense,
          previous: previousTotals.expense,
        },
        {
          label: 'Resultado',
          current: currentTotals.income - currentTotals.expense,
          previous: previousTotals.income - previousTotals.expense,
        },
      ];
    } else if (type in DIMENSIONS) {
      const { dimension, emptyName } = DIMENSIONS[type as keyof typeof DIMENSIONS];
      const [currentExpense, previousExpense] = (
        await Promise.all(
          [current, previous].map((range) =>
            getTotalsByDimension(workspaceId, range, 'EXPENSE', dimension, emptyName),
          ),
        )
      ).map((totals) => new Map(mergeByName(totals).map((t) => [t.name, t.value])));

      chartData = [...new Set([...currentExpense.keys(), ...previousExpense.keys()])].map(
        (label) => ({
          label,
          current: currentExpense.get(label) ?? 0,
          previous: previousExpense.get(label) ?? 0,
        }),
      );
    }

    return NextResponse.json({
      chartData,
      summary: {
        incomeChange,
        expenseChange,
        netChange,
      },
    });
  } catch (error) {
    console.error('Error fetching comparisons:', error);
    return NextResponse.json({ error: 'Erro ao buscar comparativos' }, { status: 500 });
  }
}
