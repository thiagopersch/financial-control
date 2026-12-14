import { type NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getMonthlyTotals, getTotalsByDimension, mergeByName } from '@/lib/queries/analytics';
import { startOfMonth, endOfMonth, subMonths, eachMonthOfInterval, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    // Janela limitada (1–36 meses): `months` vinha sem teto da query string.
    const months = Math.min(Math.max(parseInt(searchParams.get('months') || '6') || 6, 1), 36);

    const now = new Date();
    const startDate = startOfMonth(subMonths(now, months - 1));
    const endDate = endOfMonth(now);

    const workspaceId = session.user.workspaceId;
    const [monthly, categories] = await Promise.all([
      getMonthlyTotals(workspaceId, { start: startDate, end: endDate }),
      getTotalsByDimension(
        workspaceId,
        { start: startOfMonth(now), end: endDate },
        'EXPENSE',
        'category',
        'Sem categoria',
      ),
    ]);

    const chartData = eachMonthOfInterval({ start: startDate, end: endDate }).map((month) => {
      const key = format(month, 'yyyy-MM');
      const revenue = monthly(key, 'INCOME');
      const expense = monthly(key, 'EXPENSE');

      return {
        period: format(month, 'MMM/yy', { locale: ptBR }),
        revenue,
        expense,
        result: revenue - expense,
      };
    });

    const totalRevenue = chartData.reduce((sum, d) => sum + d.revenue, 0);
    const totalExpense = chartData.reduce((sum, d) => sum + d.expense, 0);

    const expenses = mergeByName(categories);
    const totalCurrentExpense = expenses.reduce((sum, c) => sum + c.value, 0);
    const expensesByCategoryArray = expenses.map(({ name, value }) => ({
      category: name,
      amount: value,
      percentage: totalCurrentExpense > 0 ? (value / totalCurrentExpense) * 100 : 0,
    }));

    return NextResponse.json({
      summary: {
        totalRevenue,
        totalExpense,
        netResult: totalRevenue - totalExpense,
      },
      chartData,
      expensesByCategory: expensesByCategoryArray,
    });
  } catch (error) {
    console.error('Error fetching DRE:', error);
    return NextResponse.json({ error: 'Erro ao buscar DRE' }, { status: 500 });
  }
}
