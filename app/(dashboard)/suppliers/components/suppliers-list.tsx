'use client';

import { ListPageHeader } from '@/components/ui/list-page-header';
import { useServerTable } from '@/hooks/use-server-table';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { SUPPLIER_SORT } from '@/lib/constants/sortable-columns';
import { Plus } from 'lucide-react';
import { SuppliersFilters } from './suppliers-filters';
import { ActionsDataTable } from '@/components/ui/actions-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { DeleteConfirmModal } from '@/components/ui/delete-confirm-modal';
import { useCrudDialogState } from '@/hooks/use-crud-dialog-state';
import { useDeleteConfirm } from '@/hooks/use-delete-confirm';
import { deleteSupplier } from '@/lib/actions/suppliers';
import type { SupplierDTO } from '@/lib/queries/suppliers';
import { formatDocument } from '@/lib/utils/document';
import { SupplierPersonType } from '@prisma/client';
import type { ColumnDef } from '@tanstack/react-table';
import { MapPin, Phone } from 'lucide-react';
import { SuppliersForm } from './suppliers-form';

interface SuppliersListProps {
  suppliers: SupplierDTO[];
  onRefresh: () => void;
  totalCount: number;
  page: number;
  pageSize: number;
}

export function SuppliersList({
  suppliers,
  onRefresh,
  totalCount,
  page,
  pageSize,
}: SuppliersListProps) {
  const filters = useUrlFilters();
  const table = useServerTable({ page, pageSize, totalCount, sortable: SUPPLIER_SORT });

  const {
    selected: selectedSupplier,
    isFormOpen,
    openCreate,
    openEdit,
    close,
  } = useCrudDialogState<SupplierDTO>();

  const {
    isOpen: isDeleteOpen,
    requestDelete: handleDelete,
    confirmDelete,
    cancel: cancelDelete,
    isRemoved,
  } = useDeleteConfirm(deleteSupplier, {
    successMessage: 'Fornecedor excluído com sucesso',
    errorMessage: 'Erro ao excluir fornecedor',
    onSuccess: onRefresh,
  });

  const columns: ColumnDef<SupplierDTO>[] = [
    {
      accessorKey: 'name',
      header: 'Nome',
      cell: ({ row }) => <span className="font-semibold">{row.original.name}</span>,
    },
    {
      accessorKey: 'personType',
      header: 'Tipo',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.personType === SupplierPersonType.INDIVIDUAL
            ? 'Pessoa Física'
            : 'Pessoa Jurídica'}
        </span>
      ),
    },
    {
      accessorKey: 'document',
      header: 'CNPJ/CPF',
      cell: ({ row }) => (
        <span className="text-muted-foreground">{formatDocument(row.original.document)}</span>
      ),
    },
    {
      accessorKey: 'isActive',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? 'paid' : 'neutral'}>
          {row.original.isActive ? 'Ativo' : 'Inativo'}
        </Badge>
      ),
    },
    {
      accessorKey: 'contact',
      header: 'Contato',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Phone className="text-muted-foreground h-3 w-3" />
          <span>{row.original.contact || '-'}</span>
        </div>
      ),
    },
    {
      accessorKey: 'address',
      header: 'Endereço',
      cell: ({ row }) => (
        <div className="flex max-w-[200px] items-center gap-1 truncate">
          <MapPin className="text-muted-foreground h-3 w-3 shrink-0" />
          <span className="truncate">{row.original.address || '-'}</span>
        </div>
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
        title="Fornecedores"
        description="Gerencie seus fornecedores e parceiros comerciais."
      />
      <DataTable
        {...table}
        columns={columns}
        data={suppliers.filter((item) => !isRemoved(item.id))}
        emptyMessage="Nenhum fornecedor criado."
        search={{ searchParams: filters.searchParams, onSearch: filters.handleSearch }}
        hasActiveFilters={filters.hasActiveFilters}
        filterPanel={
          <SuppliersFilters
            searchParams={filters.searchParams}
            applyFilters={filters.applyFilters}
            handleClearFilters={filters.handleClearFilters}
          />
        }
        toolbarActions={
          <Button type="button" onClick={openCreate}>
            <Plus />
            Novo fornecedor
          </Button>
        }
      />

      <SuppliersForm
        isOpen={isFormOpen}
        onClose={close}
        supplier={selectedSupplier}
        onSuccess={() => {
          onRefresh();
          close();
        }}
      />

      <DeleteConfirmModal
        title="Excluir Fornecedor"
        description="Tem certeza que deseja excluir este fornecedor? Esta ação não pode ser desfeita."
        isOpen={isDeleteOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </div>
  );
}
