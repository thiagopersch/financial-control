'use client';

import { ListPageHeader } from '@/components/ui/list-page-header';
import { useServerTable } from '@/hooks/use-server-table';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { RULE_SORT } from '@/lib/constants/sortable-columns';
import { RulesFilters } from './rules-filters';
import { ActionsDataTable } from '@/components/ui/actions-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Zap } from 'lucide-react';
import { useState } from 'react';
import { DeleteRuleModal } from './delete-rule-modal';
import { RuleModal } from './rule-modal';

interface RulesListProps {
  rules: any[];
  categories: { id: string; name: string; type: string; color: string }[];
  canModify?: boolean;
  totalCount: number;
  page: number;
  pageSize: number;
}

export function RulesList({
  rules,
  categories,
  canModify,
  totalCount,
  page,
  pageSize,
}: RulesListProps) {
  const filters = useUrlFilters();
  const table = useServerTable({ page, pageSize, totalCount, sortable: RULE_SORT });
  const [editingRule, setEditingRule] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const getCategoryById = (id: string) => categories.find((c) => c.id === id);

  const initialColumns: ColumnDef<any>[] = [
    {
      accessorKey: 'keyword',
      header: 'Palavra-chave',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-yellow-500" />
          <code className="bg-muted rounded px-2 py-1 font-mono text-sm">
            {row.original.keyword}
          </code>
        </div>
      ),
    },
    {
      id: 'categoryId',
      accessorFn: (rule) => getCategoryById(rule.categoryId)?.name,
      header: 'Categoria Associada',
      cell: ({ row }) => {
        const cat = getCategoryById(row.original.categoryId);
        return cat ? (
          <Badge
            variant="secondary"
            style={{
              backgroundColor: cat.color + '20',
              color: cat.color,
              border: `1px solid ${cat.color}40`,
            }}
            className="font-medium"
          >
            {cat.name}
          </Badge>
        ) : (
          <span className="text-muted-foreground text-sm">Categoria removida</span>
        );
      },
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Ações</div>,
      cell: ({ row }) => (
        <ActionsDataTable row={row} onEdit={setEditingRule} onDelete={setDeletingId} />
      ),
    },
  ];

  const columns = initialColumns.filter((col) => col.id !== 'actions' || canModify);

  return (
    <div className="flex flex-col gap-4">
      <ListPageHeader title="Regras" description="Automatize a categorização de transações." />
      <DataTable
        {...table}
        columns={columns}
        data={rules}
        emptyMessage="Nenhuma regra criada. Crie regras para categorizar transações automaticamente."
        search={{ searchParams: filters.searchParams, onSearch: filters.handleSearch }}
        hasActiveFilters={filters.hasActiveFilters}
        filterPanel={
          <RulesFilters
            searchParams={filters.searchParams}
            applyFilters={filters.applyFilters}
            handleClearFilters={filters.handleClearFilters}
            categories={categories}
          />
        }
        toolbarActions={
          canModify ? (
            <Button type="button" onClick={() => setIsCreateOpen(true)}>
              <Plus />
              Nova Regra
            </Button>
          ) : undefined
        }
      />

      <RuleModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        categories={categories}
      />

      <RuleModal
        isOpen={!!editingRule}
        onClose={() => setEditingRule(null)}
        categories={categories}
        initialData={editingRule}
      />
      <DeleteRuleModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        id={deletingId || ''}
      />
    </div>
  );
}
