'use client';

import { ListPageHeader } from '@/components/ui/list-page-header';
import { useServerTable } from '@/hooks/use-server-table';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { COST_CENTER_SORT } from '@/lib/constants/sortable-columns';
import { Plus } from 'lucide-react';
import { CostCentersFilters } from './cost-centers-filters';
import { ActionsDataTable } from '@/components/ui/actions-data-table';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { DeleteConfirmModal } from '@/components/ui/delete-confirm-modal';
import { useCrudDialogState } from '@/hooks/use-crud-dialog-state';
import { useDeleteConfirm } from '@/hooks/use-delete-confirm';
import { deleteCostCenter } from '@/lib/actions/cost-centers';
import type { CostCenterDTO } from '@/lib/queries/cost-centers';
import type { ColumnDef } from '@tanstack/react-table';
import { TrendingUp } from 'lucide-react';
import { CostCentersForm } from './cost-centers-form';

interface CostCentersListProps {
  costCenters: CostCenterDTO[];
  onRefresh: () => void;
  totalCount: number;
  page: number;
  pageSize: number;
}

export function CostCentersList({
  costCenters,
  onRefresh,
  totalCount,
  page,
  pageSize,
}: CostCentersListProps) {
  const filters = useUrlFilters();
  const table = useServerTable({ page, pageSize, totalCount, sortable: COST_CENTER_SORT });

  const {
    selected: selectedCostCenter,
    isFormOpen,
    openCreate,
    openEdit,
    close,
  } = useCrudDialogState<CostCenterDTO>();

  const {
    isOpen: isDeleteOpen,
    requestDelete: handleDelete,
    confirmDelete,
    cancel: cancelDelete,
    isRemoved,
  } = useDeleteConfirm(deleteCostCenter, {
    successMessage: 'Centro de custo excluído com sucesso',
    errorMessage: 'Erro ao excluir centro de custo',
    onSuccess: onRefresh,
  });

  const columns: ColumnDef<CostCenterDTO>[] = [
    {
      accessorKey: 'name',
      header: 'Nome',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <TrendingUp className="text-muted-foreground h-4 w-4" />
          <span className="font-semibold">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'description',
      header: 'Descrição',
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.description || '-'}</span>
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
        title="Centros de Custo"
        description="Organize suas despesas por centro de custo."
      />
      <DataTable
        {...table}
        columns={columns}
        data={costCenters.filter((item) => !isRemoved(item.id))}
        emptyMessage="Nenhum centro de custo criado."
        search={{ searchParams: filters.searchParams, onSearch: filters.handleSearch }}
        hasActiveFilters={filters.hasActiveFilters}
        filterPanel={
          <CostCentersFilters
            searchParams={filters.searchParams}
            applyFilters={filters.applyFilters}
            handleClearFilters={filters.handleClearFilters}
          />
        }
        toolbarActions={
          <Button type="button" onClick={openCreate}>
            <Plus />
            Novo Centro de Custo
          </Button>
        }
      />

      <CostCentersForm
        isOpen={isFormOpen}
        onClose={close}
        costCenter={selectedCostCenter}
        onSuccess={() => {
          onRefresh();
          close();
        }}
      />

      <DeleteConfirmModal
        title="Excluir Centro de Custo"
        description="Tem certeza que deseja excluir este centro de custo? Esta ação não pode ser desfeita."
        isOpen={isDeleteOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </div>
  );
}
