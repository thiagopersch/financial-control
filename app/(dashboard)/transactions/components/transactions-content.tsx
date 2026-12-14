'use client';

import { MonthSelector } from '@/components/month-selector';
import { ListPageHeader } from '@/components/ui/list-page-header';
import { useTransactionExport } from '@/hooks/use-transaction-export';
import { useUrlFilters } from '@/hooks/use-url-filters';
import type { WorkspaceUserOption } from '@/lib/queries/users';
import { useState } from 'react';
import { ActionButtons } from './action-buttons';
import { Filters } from './filters';
import { TransferModal } from './transfer-modal';
import { TransactionsTable } from './transactions-table';
import type { TransactionTotals } from '@/lib/utils/transaction-totals';

interface TransactionsContentProps {
  categories: any[];
  suppliers: any[];
  accounts: any[];
  accountsWithBalance?: any[];
  costCenters?: { id: string; name: string }[];
  paymentMethods?: any[];
  creditCards?: any[];
  transactionCounts?: Record<string, number>;
  users?: WorkspaceUserOption[];
  canModify?: boolean;
  transactions: any[];
  totalCount: number;
  totals: TransactionTotals;
  page: number;
  pageSize: number;
}

export function TransactionsContent({
  categories,
  suppliers,
  accounts,
  accountsWithBalance,
  costCenters,
  paymentMethods,
  creditCards,
  transactionCounts,
  users,
  canModify,
  transactions,
  totalCount,
  totals,
  page,
  pageSize,
}: TransactionsContentProps) {
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const filters = useUrlFilters({ includePeriod: true });
  const exportTransactions = useTransactionExport(filters.searchParams);

  return (
    <>
      <ListPageHeader
        title="Transações"
        description="Monitore e gerencie todas as suas entradas e saídas."
        headerActions={
          <div className="max-md:w-full">
            <MonthSelector transactionCounts={transactionCounts} restoreOnMount={false} />
          </div>
        }
      />

      <TransactionsTable
        transactions={transactions}
        categories={categories}
        suppliers={suppliers}
        accounts={accounts}
        costCenters={costCenters}
        canModify={canModify}
        totalCount={totalCount}
        totals={totals}
        page={page}
        pageSize={pageSize}
        toolbar={{
          search: {
            searchParams: filters.searchParams,
            onSearch: filters.handleSearch,
            placeholder: 'Buscar por descrição, categoria ou fornecedor...',
          },
          hasActiveFilters: filters.hasActiveFilters,
          filterPanel: (
            <Filters
              // Remonta quando a URL muda (ex.: filtros restaurados) para ressincronizar o rascunho.
              key={filters.searchParams.toString()}
              searchParams={filters.searchParams}
              applyFilters={filters.applyFilters}
              handleClearFilters={filters.handleClearFilters}
              categories={categories}
              accounts={accounts}
              users={users ?? []}
            />
          ),
          toolbarActions: canModify ? (
            <ActionButtons onTransfer={() => setIsTransferModalOpen(true)} />
          ) : undefined,
          exportable: !!canModify,
          onExport: exportTransactions,
        }}
      />

      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        accounts={accountsWithBalance || accounts}
        paymentMethods={paymentMethods ?? []}
        creditCards={creditCards ?? []}
      />
    </>
  );
}
