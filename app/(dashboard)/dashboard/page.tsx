import { BudgetProgressChart } from '@/components/dashboard/budget-progress-chart';
import { CategoryPieChart } from '@/components/dashboard/category-pie-chart';
import { DebtProgressChart } from '@/components/dashboard/debt-progress-chart';
import { GoalProgressChart } from '@/components/dashboard/goal-progress-chart';
import { OverviewChart } from '@/components/dashboard/overview-chart';
import { PaidByChart } from '@/components/dashboard/paid-by-chart';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { StatusChart } from '@/components/dashboard/status-chart';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { SupplierChart } from '@/components/dashboard/supplier-chart';
import { MonthSelector } from '@/components/month-selector';
import { PeriodLoading } from '@/components/ui/loading-overlay';
import { Skeleton } from '@/components/ui/skeleton';
import { Suspense } from 'react';
import {
  getBudgetData,
  getCategoryData,
  getChartData,
  getDashboardStats,
  getDebtsData,
  getGoalsData,
  getPaidByData,
  getRecentTransactions,
  getStatusData,
  getSummaryCount,
  getSupplierData,
  getTransactionCountsByYear,
} from '@/lib/queries/dashboard';
import { competenceRange } from '@/lib/utils/competence';
import { endOfMonth, parse, startOfMonth } from 'date-fns';

/** Overlay de loading cobre o card inteiro do gráfico dentro do grid. */
const CHART_LOADING_CLASS = 'rounded-2xl [&>[data-slot=card]]:h-full';

export default async function DashboardPage(props: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const searchParams = await props.searchParams;
  const year = searchParams.year;
  const month = searchParams.month;

  let startDate: Date | undefined;
  let endDate: Date | undefined;
  let selectedMonth: Date;

  if (!year || year === 'all') {
    // Sem parâmetros ou Todos os Períodos - sem filtro de data
    selectedMonth = new Date();
    startDate = undefined;
    endDate = undefined;
  } else if (year && month === 'all') {
    // Ano completo
    startDate = startOfMonth(new Date(parseInt(year), 0));
    endDate = endOfMonth(new Date(parseInt(year), 11));
    selectedMonth = new Date(parseInt(year), 0);
  } else if (month && month !== 'all') {
    // Mês específico
    selectedMonth = parse(`${year}-${month}`, 'yyyy-MM', new Date());
    startDate = startOfMonth(selectedMonth);
    endDate = endOfMonth(selectedMonth);
  } else {
    // Apenas ano selecionado sem mês específico - treating as full year
    startDate = startOfMonth(new Date(parseInt(year), 0));
    endDate = endOfMonth(new Date(parseInt(year), 11));
    selectedMonth = new Date(parseInt(year), 0);
  }

  const isFullYear = (year && year !== 'all' && !month) || month === 'all';
  const isAllPeriod = year === 'all';

  // Transações são filtradas por competência; metas e dívidas seguem usando datas reais.
  const competence =
    startDate && endDate
      ? isFullYear
        ? competenceRange(selectedMonth.getFullYear())
        : competenceRange(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1)
      : undefined;

  const fullYear = !!isFullYear;
  const budgetMonth = selectedMonth.getMonth() + 1;
  const budgetYear = selectedMonth.getFullYear();

  // Cada bloco consulta o que precisa: o cabeçalho aparece na hora e os cards
  // chegam conforme as consultas terminam (antes a página esperava as doze).
  return (
    <div className="animate-in fade-in space-y-8 duration-700">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral das suas finanças</p>
        </div>
        <Suspense fallback={<Skeleton className="h-10 w-64" />}>
          <Period />
        </Suspense>
      </div>

      <Suspense fallback={<Block className="h-32" />}>
        <Stats competence={competence} isFullYear={fullYear} />
      </Suspense>

      <Suspense fallback={<Block className="h-24" />}>
        <Summary startDate={startDate} endDate={endDate} month={budgetMonth} year={budgetYear} />
      </Suspense>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <PeriodLoading size="md" className={`${CHART_LOADING_CLASS} md:col-span-2 lg:col-span-4`}>
          <Suspense fallback={<Block />}>
            <Overview month={selectedMonth} isFullYear={fullYear} isAllPeriod={isAllPeriod} />
          </Suspense>
        </PeriodLoading>
        <PeriodLoading size="md" className={`${CHART_LOADING_CLASS} lg:col-span-3`}>
          <Suspense fallback={<Block />}>
            <Categories competence={competence} />
          </Suspense>
        </PeriodLoading>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <PeriodLoading size="md" className={CHART_LOADING_CLASS}>
          <Suspense fallback={<Block />}>
            <Status competence={competence} />
          </Suspense>
        </PeriodLoading>
        <PeriodLoading size="md" className={CHART_LOADING_CLASS}>
          <Suspense fallback={<Block />}>
            <Suppliers competence={competence} />
          </Suspense>
        </PeriodLoading>
        <PeriodLoading size="md" className={CHART_LOADING_CLASS}>
          <Suspense fallback={<Block />}>
            <PaidBy competence={competence} />
          </Suspense>
        </PeriodLoading>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Suspense fallback={<Block />}>
          <Debts />
        </Suspense>
        <PeriodLoading size="md" className={CHART_LOADING_CLASS}>
          <Suspense fallback={<Block />}>
            <Budgets month={budgetMonth} year={budgetYear} />
          </Suspense>
        </PeriodLoading>
        <Suspense fallback={<Block />}>
          <Goals />
        </Suspense>
      </div>

      <PeriodLoading size="md" className="rounded-2xl">
        <Suspense fallback={<Block className="h-80" />}>
          <Recent competence={competence} />
        </Suspense>
      </PeriodLoading>
    </div>
  );
}

type Competence = Parameters<typeof getDashboardStats>[0];

function Block({ className = 'h-72' }: { className?: string }) {
  return <Skeleton className={`w-full rounded-2xl ${className}`} />;
}

async function Period() {
  return <MonthSelector transactionCounts={await getTransactionCountsByYear()} />;
}

async function Stats({ competence, isFullYear }: { competence: Competence; isFullYear: boolean }) {
  return <StatsCards stats={await getDashboardStats(competence)} isFullYear={isFullYear} />;
}

async function Summary({
  startDate,
  endDate,
  month,
  year,
}: {
  startDate?: Date;
  endDate?: Date;
  month: number;
  year: number;
}) {
  return <SummaryCard {...await getSummaryCount(startDate, endDate, month, year)} />;
}

async function Overview({
  month,
  isFullYear,
  isAllPeriod,
}: {
  month: Date;
  isFullYear: boolean;
  isAllPeriod: boolean;
}) {
  const data = await getChartData(month, isFullYear, isAllPeriod);
  return <OverviewChart data={data} isFullYear={isFullYear} isAllPeriod={isAllPeriod} />;
}

async function Categories({ competence }: { competence: Competence }) {
  return <CategoryPieChart data={await getCategoryData(competence)} />;
}

async function Status({ competence }: { competence: Competence }) {
  return <StatusChart data={await getStatusData(competence)} />;
}

async function Suppliers({ competence }: { competence: Competence }) {
  return <SupplierChart data={await getSupplierData(competence)} />;
}

async function PaidBy({ competence }: { competence: Competence }) {
  return <PaidByChart data={await getPaidByData(competence)} />;
}

async function Debts() {
  const { debts } = await getDebtsData();
  return <DebtProgressChart debts={debts} />;
}

async function Budgets({ month, year }: { month: number; year: number }) {
  return <BudgetProgressChart budgets={await getBudgetData(month, year)} />;
}

async function Goals() {
  return <GoalProgressChart goals={await getGoalsData()} />;
}

async function Recent({ competence }: { competence: Competence }) {
  const transactions = await getRecentTransactions(competence);
  return (
    <RecentTransactions
      transactions={transactions.map((t) => ({ ...t, amount: Number(t.amount) }))}
    />
  );
}
