'use client';

import { ListPageHeader } from '@/components/ui/list-page-header';
import { useServerTable } from '@/hooks/use-server-table';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { PAYMENT_METHOD_SORT } from '@/lib/constants/sortable-columns';
import { Plus } from 'lucide-react';
import { PaymentMethodsFilters } from './payment-methods-filters';
import { ActionsDataTable } from '@/components/ui/actions-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { DeleteConfirmModal } from '@/components/ui/delete-confirm-modal';
import { useCrudDialogState } from '@/hooks/use-crud-dialog-state';
import { useDeleteConfirm } from '@/hooks/use-delete-confirm';
import { deletePaymentMethod } from '@/lib/actions/payment-methods';
import type { AccountDTO } from '@/lib/queries/accounts';
import type { PaymentMethodDTO } from '@/lib/queries/payment-methods';
import type { ColumnDef } from '@tanstack/react-table';
import { Wallet } from 'lucide-react';
import { PaymentMethodsForm } from './payment-methods-form';

interface PaymentMethodsListProps {
  paymentMethods: PaymentMethodDTO[];
  accounts: AccountDTO[];
  totalCount: number;
  page: number;
  pageSize: number;
  onRefresh: () => void;
}

export function PaymentMethodsList({
  paymentMethods,
  accounts,
  totalCount,
  page,
  pageSize,
  onRefresh,
}: PaymentMethodsListProps) {
  const filters = useUrlFilters();
  const table = useServerTable({ page, pageSize, totalCount, sortable: PAYMENT_METHOD_SORT });

  const {
    selected: selectedPaymentMethod,
    isFormOpen,
    openCreate,
    openEdit,
    close,
  } = useCrudDialogState<PaymentMethodDTO>();

  const {
    isOpen: isDeleteOpen,
    requestDelete: handleDelete,
    confirmDelete,
    cancel: cancelDelete,
    isRemoved,
  } = useDeleteConfirm(deletePaymentMethod, {
    successMessage: 'Meio de pagamento excluído com sucesso',
    errorMessage: 'Erro ao excluir meio de pagamento',
    onSuccess: onRefresh,
  });

  const columns: ColumnDef<PaymentMethodDTO>[] = [
    {
      accessorKey: 'name',
      header: 'Nome',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: row.original.color || '#6366f1' }}
          />
          <span className="font-semibold">{row.original.name}</span>
        </div>
      ),
    },
    {
      id: 'accounts',
      accessorFn: (row) => row.accounts.map((account) => account.name).join(', '),
      header: 'Contas vinculadas',
      cell: ({ row }) =>
        row.original.accounts.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {row.original.accounts.map((account) => (
              <Badge key={account.id} variant="secondary" className="gap-1.5 font-normal">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: account.color || '#000000' }}
                />
                {account.name}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground">Nenhuma conta vinculada</span>
        ),
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Ações</div>,
      cell: ({ row }) => <ActionsDataTable row={row} onEdit={openEdit} onDelete={handleDelete} />,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <ListPageHeader
        title="Meios de Pagamento"
        description="Gerencie os meios de pagamento e vincule uma ou mais contas a cada um."
      />

      {totalCount === 0 && !filters.hasActiveFilters && !filters.searchParams.get('q') ? (
        <div className="bg-muted/30 flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-12">
          <div className="bg-background mb-4 rounded-full p-4">
            <Wallet className="text-muted-foreground h-8 w-8" />
          </div>
          <h3 className="text-lg font-medium">Nenhum meio de pagamento encontrado</h3>
          <p className="text-muted-foreground mb-4">
            Cadastre um meio de pagamento e vincule as contas correspondentes.
          </p>
          <Button onClick={openCreate}>Adicionar Meio de Pagamento</Button>
        </div>
      ) : (
        <DataTable
          {...table}
          columns={columns}
          data={paymentMethods.filter((item) => !isRemoved(item.id))}
          emptyMessage="Nenhum meio de pagamento encontrado."
          search={{ searchParams: filters.searchParams, onSearch: filters.handleSearch }}
          hasActiveFilters={filters.hasActiveFilters}
          filterPanel={
            <PaymentMethodsFilters
              searchParams={filters.searchParams}
              applyFilters={filters.applyFilters}
              handleClearFilters={filters.handleClearFilters}
            />
          }
          toolbarActions={
            <Button type="button" onClick={openCreate}>
              <Plus />
              Novo Meio de Pagamento
            </Button>
          }
        />
      )}

      <PaymentMethodsForm
        isOpen={isFormOpen}
        onClose={close}
        paymentMethod={selectedPaymentMethod}
        accounts={accounts}
        onSuccess={() => {
          onRefresh();
          close();
        }}
      />

      <DeleteConfirmModal
        title="Excluir Meio de Pagamento"
        description="Tem certeza que deseja excluir este meio de pagamento? Esta ação não pode ser desfeita."
        isOpen={isDeleteOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </div>
  );
}
