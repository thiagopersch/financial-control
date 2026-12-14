import type { TransactionGroup } from '@/lib/utils/transaction-page';
import { getTransactionSituation } from '@/lib/utils/transaction-status';

type TotalsTransaction = {
  type: string;
  status: string;
  amount: number | string | { toString(): string };
  date: Date | string;
  dueDate: Date | string | null;
};

export interface AmountCount {
  count: number;
  amount: number;
}

export interface TransactionTotals {
  count: number;
  expense: AmountCount & {
    paid: AmountCount;
    pending: AmountCount;
    /** Parte do `pending` já vencida (mesma regra da linha vermelha da tabela). */
    overdue: AmountCount;
    /** Percentual (0–100) do valor das despesas já pago. */
    paidPercent: number;
  };
  income: AmountCount & { received: AmountCount; pending: AmountCount };
  /** Receitas − despesas (previsto, independente do status). */
  balance: number;
  /** Recebido − pago (o que já se realizou). */
  realizedBalance: number;
}

const empty = (): AmountCount => ({ count: 0, amount: 0 });

function add(bucket: AmountCount, amount: number, count = 1) {
  bucket.count += count;
  bucket.amount += amount;
}

/**
 * Totais do rodapé a partir dos grupos por tipo/status. Transferências só entram
 * na contagem geral.
 */
export function totalsFromGroups(
  groups: readonly TransactionGroup[],
  /** Parte das despesas não pagas que já venceu. */
  overdue: AmountCount,
): TransactionTotals {
  const expense = { ...empty(), paid: empty(), pending: empty(), overdue };
  const income = { ...empty(), received: empty(), pending: empty() };
  let count = 0;

  for (const group of groups) {
    count += group.count;
    const isPaid = group.status === 'PAID';
    if (group.type === 'EXPENSE') {
      add(expense, group.amount, group.count);
      add(isPaid ? expense.paid : expense.pending, group.amount, group.count);
    } else if (group.type === 'INCOME') {
      add(income, group.amount, group.count);
      add(isPaid ? income.received : income.pending, group.amount, group.count);
    }
  }

  return {
    count,
    expense: {
      ...expense,
      paidPercent:
        expense.amount > 0 ? Math.round((expense.paid.amount / expense.amount) * 100) : 0,
    },
    income,
    balance: income.amount - expense.amount,
    realizedBalance: income.received.amount - expense.paid.amount,
  };
}

/** Os mesmos totais somando linha a linha. */
export function summarizeTransactions(
  transactions: readonly TotalsTransaction[],
  now: Date = new Date(),
): TransactionTotals {
  const overdue = empty();
  const groups = transactions.map((transaction) => {
    const amount = Number(transaction.amount);
    if (
      transaction.type === 'EXPENSE' &&
      transaction.status !== 'PAID' &&
      getTransactionSituation(transaction, now) === 'OVERDUE'
    ) {
      add(overdue, amount);
    }
    return { type: transaction.type, status: transaction.status, count: 1, amount };
  });

  return totalsFromGroups(groups, overdue);
}
