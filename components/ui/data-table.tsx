'use client';

import { DataTableCards, type CardColumn } from '@/components/ui/data-table-cards';
import {
  type AnyColumn,
  buildGetters,
  columnId,
  compareValues,
  normalizeText,
  renderColumnCell,
  type SortState,
} from '@/components/ui/data-table-columns';
import { DataTableExportMenu, toExportValue } from '@/components/ui/data-table-export-menu';
import type { DataTableGridProps, GridRow } from '@/components/ui/data-table-grid';
import { type RowTone, toneSx } from '@/components/ui/data-table-tones';
import {
  DataTableToolbar,
  type DataTableSearch,
  FilterPanelCollapse,
} from '@/components/ui/data-table-toolbar';
import { Skeleton } from '@/components/ui/skeleton';
import { useMediaQuery } from '@/hooks/use-media-query';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants/pagination';
import type { ExportFormat, ExportTable } from '@/lib/table-export';
import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';

export type { RowTone } from '@/components/ui/data-table-tones';
export type { SortState } from '@/components/ui/data-table-columns';

interface ManualPaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  emptyMessage?: string;
  /** Ordem inicial de tabelas com todos os dados no client. */
  initialSorting?: SortingState;
  pageSize?: number;
  /** Paginação no servidor. */
  manualPagination?: ManualPaginationProps;
  /** Ordenação no servidor: atual, alteração e colunas que o backend aceita. */
  sort?: SortState;
  onSortChange?: (sort: SortState | undefined) => void;
  sortableColumns?: readonly string[];
  /** Dados novos a caminho: mostra o skeleton sobre a tabela. */
  refreshing?: boolean;
  /** Busca no servidor. Sem ela, a caixa filtra os dados já carregados. */
  search?: DataTableSearch;
  searchable?: boolean;
  filterPanel?: React.ReactNode;
  hasActiveFilters?: boolean;
  toolbarActions?: React.ReactNode;
  /** Substitui a exportação das linhas em tela (ex.: endpoint que exporta tudo). */
  onExport?: (format: ExportFormat) => void;
  exportable?: boolean;
  footer?: React.ReactNode;
  onRowClick?: (row: TData) => void;
  getRowTone?: (row: TData) => RowTone | undefined;
}

/** Espaço reservado enquanto o código da grade é baixado. */
function GridFallback() {
  return (
    <div className="flex flex-col gap-2" aria-busy="true">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}

const DataTableGrid = dynamic(() => import('./data-table-grid'), {
  ssr: false,
  loading: () => <GridFallback />,
}) as <TData>(props: DataTableGridProps<TData>) => React.ReactElement;

/**
 * Tabela de listagem: MUI X DataGrid consumindo colunas do TanStack Table, com
 * busca, filtros, exportação e ações na barra; no celular vira uma lista de cards.
 */
export function DataTable<TData, TValue>({
  columns,
  data,
  emptyMessage = 'Nenhum resultado encontrado.',
  initialSorting = [],
  pageSize = DEFAULT_PAGE_SIZE,
  manualPagination,
  sort,
  onSortChange,
  sortableColumns,
  refreshing = false,
  search,
  searchable = true,
  filterPanel,
  hasActiveFilters = false,
  toolbarActions,
  onExport,
  exportable = true,
  footer,
  onRowClick,
  getRowTone,
}: DataTableProps<TData, TValue>) {
  const phone = useMediaQuery('(max-width: 767px)');
  const manual = !!manualPagination;
  const serverSort = manual && !!onSortChange;

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [quickFilter, setQuickFilter] = useState('');
  const [clientPagination, setClientPagination] = useState<GridPaginationModel>({
    page: 0,
    pageSize,
  });
  const [clientSort, setClientSort] = useState<GridSortModel>(() =>
    initialSorting.map((s) => ({ field: s.id, sort: s.desc ? 'desc' : 'asc' })),
  );

  const cols = columns as unknown as AnyColumn<TData>[];
  const getters = useMemo(() => buildGetters(cols), [cols]);
  const rows = useMemo<GridRow<TData>[]>(
    () =>
      data.map((original, index) => {
        const id = (original as { id?: unknown }).id;
        return { id: id == null ? `row-${index}` : String(id), index, original };
      }),
    [data],
  );

  // ── Ordenação e paginação ──────────────────────────────────────────────────
  const sortableKey = sortableColumns?.join('|') ?? '';
  const sortableIds = useMemo(() => {
    const allowed = new Set(sortableKey.split('|'));
    return new Set(
      cols
        .filter((col) => {
          const id = columnId(col);
          if (id === 'actions') return false;
          if (manual) return serverSort && allowed.has(id);
          return col.enableSorting !== false && getters.has(id);
        })
        .map(columnId),
    );
  }, [cols, getters, manual, serverSort, sortableKey]);

  // Memoizados por valor: um array novo a cada render faria a grade voltar à página 1.
  const sortField = sort?.field;
  const sortDirection = sort?.direction;
  const serverSortModel = useMemo<GridSortModel>(
    () => (sortField ? [{ field: sortField, sort: sortDirection }] : []),
    [sortField, sortDirection],
  );
  const sortModel = manual ? serverSortModel : clientSort;
  const page = manualPagination?.page;
  const size = manualPagination?.pageSize;
  const serverPagination = useMemo<GridPaginationModel>(
    () => ({ page: (page ?? 1) - 1, pageSize: size ?? pageSize }),
    [page, size, pageSize],
  );
  const paginationModel = manual ? serverPagination : clientPagination;

  const handlePagination = (model: GridPaginationModel) => {
    if (!manualPagination) setClientPagination(model);
    else if (model.pageSize !== manualPagination.pageSize) {
      manualPagination.onPageSizeChange(model.pageSize);
    } else if (model.page !== manualPagination.page - 1) {
      manualPagination.onPageChange(model.page + 1);
    }
  };

  const handleSort = (model: GridSortModel) => {
    if (!manual) return setClientSort(model);
    const next = model[0];
    if (!next && !sortField) return;
    onSortChange?.(next ? { field: next.field, direction: next.sort ?? 'asc' } : undefined);
  };

  // ── Busca ──────────────────────────────────────────────────────────────────
  const clientSearch: DataTableSearch = {
    searchParams: new URLSearchParams(quickFilter ? { q: quickFilter } : {}),
    onSearch: (value) => {
      setQuickFilter(value);
      setClientPagination((model) => ({ ...model, page: 0 }));
    },
  };
  const activeSearch = !searchable ? undefined : (search ?? (manual ? undefined : clientSearch));

  // Dados no client: o mesmo filtro vale para a grade e para os cards.
  const filteredRows = useMemo(() => {
    const terms = normalizeText(quickFilter).split(/\s+/).filter(Boolean);
    if (manual || terms.length === 0) return rows;
    return rows.filter((row) => {
      const text = normalizeText(
        cols
          .flatMap((c) => [
            getters.get(columnId(c))?.(row.original, row.index),
            c.meta?.exportValue?.(row.original),
          ])
          .join(' '),
      );
      return terms.every((term) => text.includes(term));
    });
  }, [rows, quickFilter, manual, cols, getters]);

  // ── Barra ──────────────────────────────────────────────────────────────────
  const totalCount = manualPagination?.totalCount ?? filteredRows.length;
  const currentPageOnly = manual && totalCount > data.length;

  const cardColumns: CardColumn[] = cols.map((c) => {
    const id = columnId(c);
    const label = typeof c.header === 'string' && c.header ? c.header : id;
    return { id, label, kind: id === 'actions' ? 'actions' : 'field' };
  });
  const columnById = new Map(cols.map((c) => [columnId(c), c]));

  const collectCardRows = (): ExportTable => {
    const exported = cardColumns.filter((c) => c.kind === 'field');
    return {
      headers: exported.map((c) => c.label),
      rows: filteredRows.map((row) =>
        exported.map((c) =>
          toExportValue(
            columnById.get(c.id)?.meta?.exportValue?.(row.original) ??
              getters.get(c.id)?.(row.original, row.index),
          ),
        ),
      ),
    };
  };

  const toolbar = (tools: React.ReactNode) => (
    <>
      <DataTableToolbar
        search={activeSearch}
        hasFilterPanel={!!filterPanel}
        hasActiveFilters={hasActiveFilters}
        filtersOpen={filtersOpen}
        onToggleFilters={() => setFiltersOpen((open) => !open)}
        tools={tools}
        actions={toolbarActions}
      />
      {filterPanel && <FilterPanelCollapse open={filtersOpen}>{filterPanel}</FilterPanelCollapse>}
    </>
  );

  const renderExport = (collect: () => ExportTable | null) =>
    exportable && (
      <DataTableExportMenu
        collect={collect}
        onExport={onExport}
        currentPageOnly={currentPageOnly}
      />
    );

  if (phone) {
    const cardSort: SortState | undefined = manual
      ? sort
      : clientSort[0]
        ? { field: clientSort[0].field, direction: clientSort[0].sort ?? 'asc' }
        : undefined;
    let list = filteredRows;
    const getter = !manual && clientSort[0] ? getters.get(clientSort[0].field) : undefined;
    if (getter) {
      const direction = clientSort[0].sort === 'desc' ? -1 : 1;
      list = [...list].sort(
        (a, b) =>
          direction * compareValues(getter(a.original, a.index), getter(b.original, b.index)),
      );
    }
    // A busca pode encolher a lista: nunca fica numa página vazia.
    const lastPage = Math.max(0, Math.ceil(list.length / clientPagination.pageSize) - 1);
    const start = Math.min(clientPagination.page, lastPage) * clientPagination.pageSize;
    return (
      <div className="flex flex-col gap-3" aria-busy={refreshing || undefined}>
        {toolbar(renderExport(collectCardRows))}
        <DataTableCards<TData>
          columns={cardColumns}
          rows={manual ? list : list.slice(start, start + clientPagination.pageSize)}
          renderCell={(id, row) => {
            const col = columnById.get(id);
            return col ? renderColumnCell(col, getters, row) : null;
          }}
          sortable={cardColumns.filter((c) => sortableIds.has(c.id))}
          sort={cardSort}
          onSortChange={(next) => handleSort([{ field: next.field, sort: next.direction }])}
          onRowClick={onRowClick}
          getRowSx={(row) => {
            const tone = getRowTone?.(row);
            return tone ? toneSx(tone) : undefined;
          }}
          loading={refreshing}
          emptyMessage={emptyMessage}
          page={manual ? paginationModel.page : Math.min(paginationModel.page, lastPage)}
          pageSize={paginationModel.pageSize}
          total={totalCount}
          onPageChange={(next) => handlePagination({ ...paginationModel, page: next })}
          onPageSizeChange={(next) => handlePagination({ page: 0, pageSize: next })}
        />
        {footer}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3" aria-busy={refreshing || undefined}>
      <DataTableGrid<TData>
        cols={cols}
        getters={getters}
        rows={filteredRows}
        sortableIds={sortableIds}
        manual={manual}
        totalCount={totalCount}
        paginationModel={paginationModel}
        onPaginationModelChange={handlePagination}
        sortModel={sortModel}
        onSortModelChange={handleSort}
        refreshing={refreshing}
        emptyMessage={emptyMessage}
        onRowClick={onRowClick}
        getRowTone={getRowTone}
        renderToolbar={toolbar}
        renderExport={renderExport}
      />
      {footer}
    </div>
  );
}
