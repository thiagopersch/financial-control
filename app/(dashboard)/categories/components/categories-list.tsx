'use client';

import { ListPageHeader } from '@/components/ui/list-page-header';
import { useServerTable } from '@/hooks/use-server-table';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { CATEGORY_SORT } from '@/lib/constants/sortable-columns';
import { Plus } from 'lucide-react';
import { CategoriesFilters } from './categories-filters';
import { ActionsDataTable } from '@/components/ui/actions-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { DeleteConfirmModal } from '@/components/ui/delete-confirm-modal';
import { useCrudDialogState } from '@/hooks/use-crud-dialog-state';
import { useDeleteConfirm } from '@/hooks/use-delete-confirm';
import { deleteCategory } from '@/lib/actions/categories';
import { hasPermission } from '@/lib/permissions/has-permission';
import type { CategoryDTO } from '@/lib/queries/categories';
import { TransactionType } from '@prisma/client';
import type { ColumnDef } from '@tanstack/react-table';
import { useSession } from 'next-auth/react';
import { CategoriesForm } from './categories-form';

interface CategoriesListProps {
  categories: CategoryDTO[];
  onRefresh: () => void;
  totalCount: number;
  page: number;
  pageSize: number;
  colors?: string[];
}

export function CategoriesList({
  categories,
  onRefresh,
  totalCount,
  page,
  pageSize,
  colors,
}: CategoriesListProps) {
  const { data: session } = useSession();
  const canModify = hasPermission(session?.user?.permissions, 'categories', 'UPDATE');

  const filters = useUrlFilters();
  const table = useServerTable({ page, pageSize, totalCount, sortable: CATEGORY_SORT });

  const {
    selected: selectedCategory,
    isFormOpen,
    openCreate,
    openEdit,
    close,
  } = useCrudDialogState<CategoryDTO>();

  const {
    isOpen: isDeleteOpen,
    requestDelete: handleDelete,
    confirmDelete,
    cancel: cancelDelete,
    isRemoved,
  } = useDeleteConfirm(deleteCategory, {
    successMessage: 'Categoria excluída com sucesso',
    errorMessage: 'Erro ao excluir categoria',
    onSuccess: onRefresh,
  });

  const initialColumns: ColumnDef<CategoryDTO>[] = [
    {
      accessorKey: 'color',
      header: 'Cor',
      cell: ({ row }) => (
        <div
          className="h-5 w-5 rounded-full border border-black/15 shadow-inner"
          style={{ backgroundColor: row.original.color }}
        />
      ),
    },
    {
      accessorKey: 'name',
      header: 'Nome',
      cell: ({ row }) => <span className="font-semibold">{row.original.name}</span>,
    },
    {
      accessorKey: 'type',
      header: 'Tipo',
      cell: ({ row }) => {
        const type = row.original.type;
        return (
          <Badge variant={type === TransactionType.INCOME ? 'income' : 'expense'}>
            {type === TransactionType.INCOME ? 'Receita' : 'Despesa'}
          </Badge>
        );
      },
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Ações</div>,
      cell: ({ row }) => <ActionsDataTable row={row} onEdit={openEdit} onDelete={handleDelete} />,
    },
  ];

  const columns = initialColumns.filter((col) => col.id !== 'actions' || canModify);

  return (
    <div className="flex flex-col gap-4">
      <ListPageHeader
        title="Categorias"
        description="Organize suas transações com categorias personalizadas."
      />
      <DataTable
        {...table}
        columns={columns}
        data={categories.filter((item) => !isRemoved(item.id))}
        emptyMessage="Nenhuma categoria criada."
        search={{ searchParams: filters.searchParams, onSearch: filters.handleSearch }}
        hasActiveFilters={filters.hasActiveFilters}
        filterPanel={
          <CategoriesFilters
            searchParams={filters.searchParams}
            applyFilters={filters.applyFilters}
            handleClearFilters={filters.handleClearFilters}
            colors={colors}
          />
        }
        toolbarActions={
          canModify ? (
            <Button type="button" onClick={openCreate}>
              <Plus />
              Nova Categoria
            </Button>
          ) : undefined
        }
      />

      <CategoriesForm
        isOpen={isFormOpen}
        onClose={close}
        category={selectedCategory}
        onSuccess={() => {
          onRefresh();
          close();
        }}
      />

      <DeleteConfirmModal
        title="Exclusão de Categoria"
        description="Tem certeza que deseja excluir esta categoria? Esta ação não pode ser desfeita."
        isOpen={isDeleteOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        confirmText="Confirmar"
        cancelText="Cancelar"
      />
    </div>
  );
}
