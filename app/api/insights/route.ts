import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getTotalsByDimension, getTotalsByType } from '@/lib/queries/analytics';
import { startOfMonth, endOfMonth, subMonths } from 'date-fns';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const currentMonthEnd = endOfMonth(now);
    const previousMonthStart = startOfMonth(subMonths(now, 1));
    const previousMonthEnd = endOfMonth(subMonths(now, 1));

    const workspaceId = session.user.workspaceId;
    const current = { start: currentMonthStart, end: currentMonthEnd };
    const previous = { start: previousMonthStart, end: previousMonthEnd };
    const byCategory = (range: typeof current) =>
      getTotalsByDimension(workspaceId, range, 'EXPENSE', 'category', 'Sem categoria');

    const [currentTotals, previousTotals, currentExpenses, previousExpenses] = await Promise.all([
      getTotalsByType(workspaceId, current),
      getTotalsByType(workspaceId, previous),
      byCategory(current),
      byCategory(previous),
    ]);

    const summary = {
      totalIncome: currentTotals.income,
      totalExpense: currentTotals.expense,
      netResult: currentTotals.income - currentTotals.expense,
      previousIncome: previousTotals.income,
      previousExpense: previousTotals.expense,
      previousNetResult: previousTotals.income - previousTotals.expense,
    };

    const previousById = new Map(previousExpenses.map((c) => [c.id, c.value]));

    const comparisons = currentExpenses.map((cat) => {
      const prevAmount = previousById.get(cat.id) ?? 0;
      return {
        category: cat.name,
        currentMonth: cat.value,
        previousMonth: prevAmount,
        change: prevAmount > 0 ? ((cat.value - prevAmount) / prevAmount) * 100 : 0,
        color: cat.color,
      };
    });

    const totalExpense = currentTotals.expense;

    const highlights = currentExpenses.slice(0, 10).map((cat) => {
      const prevAmount = previousById.get(cat.id) ?? 0;
      return {
        category: cat.name,
        amount: cat.value,
        percentage: totalExpense > 0 ? (cat.value / totalExpense) * 100 : 0,
        trend: cat.value > prevAmount ? 'up' : cat.value < prevAmount ? 'down' : 'stable',
        color: cat.color,
      };
    });

    const insights: Array<{
      type: 'increase' | 'decrease' | 'warning' | 'info';
      title: string;
      description: string;
    }> = [];

    if (summary.netResult < 0) {
      insights.push({
        type: 'warning',
        title: 'Despesas superiores às receitas',
        description: `Neste mês você gastou R$ ${Math.abs(summary.netResult).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} a mais do que recebeu.`,
      });
    }

    if (summary.totalExpense > previousTotals.expense && previousTotals.expense > 0) {
      const increase = (
        ((summary.totalExpense - previousTotals.expense) / previousTotals.expense) *
        100
      ).toFixed(1);
      insights.push({
        type: 'decrease',
        title: 'Aumento nas despesas',
        description: `Suas despesas aumentaram ${increase}% em relação ao mês anterior.`,
      });
    }

    const topCategory = highlights[0];
    if (topCategory) {
      insights.push({
        type: 'info',
        title: `Maior gasto: ${topCategory.category}`,
        description: `Esta categoria representa ${topCategory.percentage.toFixed(1)}% do total das suas despesas.`,
      });
    }

    if (summary.totalIncome > previousTotals.income && previousTotals.income > 0) {
      const increase = (
        ((summary.totalIncome - previousTotals.income) / previousTotals.income) *
        100
      ).toFixed(1);
      insights.push({
        type: 'increase',
        title: 'Aumento nas receitas',
        description: `Suas receitas aumentaram ${increase}% em relação ao mês anterior.`,
      });
    }

    return NextResponse.json({
      summary,
      comparisons,
      highlights,
      insights,
    });
  } catch (error) {
    console.error('Error fetching insights:', error);
    return NextResponse.json({ error: 'Erro ao buscar insights' }, { status: 500 });
  }
}
