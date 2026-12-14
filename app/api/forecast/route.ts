import { type NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getExpenseCategoryStats, getMonthlyTotals } from '@/lib/queries/analytics';
import { startOfMonth, subMonths, addMonths, format, eachMonthOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    // Janela limitada (1–24 meses): `months` vinha sem teto da query string.
    const months = Math.min(Math.max(parseInt(searchParams.get('months') || '3') || 3, 1), 24);
    const forecastMonths = months;

    const now = new Date();
    const historicalStart = startOfMonth(subMonths(now, months));
    const historicalEnd = startOfMonth(now);

    const workspaceId = session.user.workspaceId;
    const range = { start: historicalStart, end: historicalEnd };
    const [monthly, categoryStats] = await Promise.all([
      getMonthlyTotals(workspaceId, range),
      getExpenseCategoryStats(workspaceId, range),
    ]);

    const monthInterval = eachMonthOfInterval({ start: historicalStart, end: historicalEnd });
    const monthlyTotals = monthInterval.map((month) =>
      monthly(format(month, 'yyyy-MM'), 'EXPENSE'),
    );

    const average =
      monthlyTotals.length > 0
        ? monthlyTotals.reduce((sum, v) => sum + v, 0) / monthlyTotals.length
        : 0;

    const trend =
      monthlyTotals.length >= 2
        ? monthlyTotals[monthlyTotals.length - 1] > monthlyTotals[monthlyTotals.length - 2]
          ? 1
          : -1
        : 0;

    const forecastMonthsArray = eachMonthOfInterval({
      start: addMonths(startOfMonth(now), 1),
      end: addMonths(startOfMonth(now), forecastMonths),
    });

    const chartData = monthInterval.concat(forecastMonthsArray).map((month, index) => {
      const isForecast = index >= monthInterval.length;
      const value = isForecast
        ? average + trend * average * 0.1 * (index - monthInterval.length + 1)
        : monthlyTotals[index];

      return {
        month: format(month, 'MMM/yy', { locale: ptBR }),
        actual: isForecast ? null : value,
        forecast: value,
      };
    });

    const categoryForecast = categoryStats
      .map(({ category, average: catAverage, last }) => {
        const trend = last > catAverage ? 'up' : last < catAverage ? 'down' : 'stable';
        const forecast =
          trend === 'up' ? catAverage * 1.05 : trend === 'down' ? catAverage * 0.95 : catAverage;

        return { category, average: catAverage, forecast, trend };
      })
      .sort((a, b) => b.forecast - a.forecast)
      .slice(0, 10);

    return NextResponse.json({
      chartData,
      categoryForecast,
    });
  } catch (error) {
    console.error('Error fetching forecast:', error);
    return NextResponse.json({ error: 'Erro ao buscar previsão' }, { status: 500 });
  }
}
