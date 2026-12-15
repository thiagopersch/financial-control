'use client';

import { Button } from '@/components/ui/button';
import { type AnyColumn, columnId, renderColumnCell } from '@/components/ui/data-table-columns';
import { toExportValue } from '@/components/ui/data-table-export-menu';
import { type RowTone, toneSx } from '@/components/ui/data-table-tones';
import { PAGE_SIZE_OPTIONS } from '@/lib/constants/pagination';
import type { ExportTable } from '@/lib/table-export';
import Box from '@mui/material/Box';
import type { Theme } from '@mui/material/styles';
import {
  ColumnsPanelTrigger,
  DataGrid,
  type GridColDef,
  gridFilteredSortedRowEntriesSelector,
  type GridPaginationModel,
  type GridRenderCellParams,
  type GridSortModel,
  gridVisibleColumnDefinitionsSelector,
  Toolbar,
  ToolbarButton,
  useGridApiRef,
} from '@mui/x-data-grid';
import { ptBR } from '@mui/x-data-grid/locales';
import { Columns3 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef } from 'react';

export type GridRow<TData> = { id: string; index: number; original: TData };

export interface DataTableGridProps<TData> {
  cols: AnyColumn<TData>[];
  getters: Map<string, (row: TData, index: number) => unknown>;
  rows: GridRow<TData>[];
  sortableIds: ReadonlySet<string>;
  /** Paginação e ordenação no servidor. */
  manual: boolean;
  totalCount: number;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  sortModel: GridSortModel;
  onSortModelChange: (model: GridSortModel) => void;
  refreshing: boolean;
  emptyMessage: string;
  onRowClick?: (row: TData) => void;
  getRowTone?: (row: TData) => RowTone | undefined;
  renderToolbar: (tools: React.ReactNode) => React.ReactNode;
  renderExport: (collect: () => ExportTable | null) => React.ReactNode;
}

const LOCALE_TEXT = ptBR.components.MuiDataGrid.defaultProps.localeText;
const INTERACTIVE_SELECTOR =
  'button, a, input, label, select, textarea, [role=checkbox], [role=menuitem], [role=menu]';
const ACTIONS_CLASS = 'data-table-actions-cell';

const TONES: RowTone[] = ['paid', 'pending', 'overdue', 'dueSoon', 'danger', 'selected', 'muted'];

const gridSx = [
  {
    border: (theme: Theme) => `1px solid ${theme.vars!.palette.divider}`,
    borderRadius: 1.5,
    bgcolor: 'background.paper',
    '--DataGrid-containerBackground': 'transparent',
    '& .MuiDataGrid-columnHeaderTitle': {
      typography: 'overline',
      color: 'text.secondary',
    },
    '& .MuiDataGrid-cell': { py: 1, display: 'flex', alignItems: 'center' },
    '& .MuiDataGrid-row--dynamicHeight > .MuiDataGrid-cell': { whiteSpace: 'nowrap' },
    '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within':
      { outline: 'none' },
    // Foco por teclado continua visível.
    '& .MuiDataGrid-cell:focus-visible, & .MuiDataGrid-columnHeader:focus-visible': {
      outline: '2px solid var(--mui-palette-primary-main)',
      outlineOffset: -2,
    },
    '& .data-table-clickable-row': { cursor: 'pointer' },
    [`& .${ACTIONS_CLASS}`]: { borderLeft: '1px solid var(--mui-palette-divider)' },
    [`& .MuiDataGrid-columnHeader.${ACTIONS_CLASS} .MuiDataGrid-columnSeparator`]: {
      display: 'none',
    },
  },
  Object.assign(
    {},
    ...TONES.map((tone) => ({ [`& .data-table-row-${tone}`]: toneSx(tone) })),
  ) as object,
];

/** A barra do app desenhada dentro da grade (necessário para o botão de colunas). */
function GridToolbar({ render }: { render?: () => React.ReactNode }) {
  return (
    <Toolbar style={{ display: 'block', flex: '0 0 auto', minHeight: 0, padding: 8 }}>
      {render?.()}
    </Toolbar>
  );
}

/** Grade de telas largas: carregada sob demanda (o celular usa cards). */
export default function DataTableGrid<TData>({
  cols,
  getters,
  rows,
  sortableIds,
  manual,
  totalCount,
  paginationModel,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  refreshing,
  emptyMessage,
  onRowClick,
  getRowTone,
  renderToolbar,
  renderExport,
}: DataTableGridProps<TData>) {
  const apiRef = useGridApiRef();

  // ── Colunas ────────────────────────────────────────────────────────────────
  const gridColumns = useMemo<GridColDef<GridRow<TData>>[]>(() => {
    return cols.map((col, index) => {
      const id = columnId(col) || `col-${index}`;
      const isActions = id === 'actions';
      const meta = col.meta ?? {};
      const align = meta.align ?? (isActions ? 'right' : 'left');
      const getter = getters.get(id);
      const def: GridColDef<GridRow<TData>> = {
        field: id,
        headerName: typeof col.header === 'string' ? col.header : isActions ? 'Ações' : id,
        sortable: sortableIds.has(id),
        filterable: false,
        disableColumnMenu: true,
        hideable: !isActions,
        description: meta.description,
        disableExport: isActions,
        align,
        headerAlign: align,
        ...(isActions
          ? {
              width: meta.width ?? 80,
              resizable: false,
              cellClassName: ACTIONS_CLASS,
              headerClassName: ACTIONS_CLASS,
            }
          : meta.width
            ? { width: meta.width, minWidth: meta.minWidth ?? 60 }
            : // `flex` marca as colunas medidas pelo conteúdo (autosize abaixo).
              { flex: meta.flex ?? 1, minWidth: meta.minWidth ?? 120 }),
        valueGetter: (_value, row) =>
          getter ? getter(row.original, row.index) : meta.exportValue?.(row.original),
        // O valor formatado é o que vai para a exportação.
        ...(meta.exportValue && {
          valueFormatter: (_value: unknown, row: GridRow<TData>) => meta.exportValue!(row.original),
        }),
        renderCell: (params: GridRenderCellParams<GridRow<TData>>) =>
          renderColumnCell(col, getters, params.row),
      };
      return def;
    });
  }, [cols, getters, sortableIds]);

  // ── Largura das colunas ────────────────────────────────────────────────────
  // As células não quebram linha: as colunas são medidas pelo que está em tela.
  const measuredWidths = useRef(new Map<string, number>());
  const userResized = useRef(false);
  const fillKey = cols
    .filter((c) => c.meta?.fill)
    .map(columnId)
    .join('|');

  const rememberWidths = useCallback(() => {
    for (const column of apiRef.current?.getAllColumns() ?? []) {
      measuredWidths.current.set(column.field, column.computedWidth);
    }
  }, [apiRef]);

  // Colunas recriadas voltam à largura padrão: restaura no mesmo commit (sem piscar).
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    const restored = api.getAllColumns().flatMap((column) => {
      const width = column.flex != null ? measuredWidths.current.get(column.field) : undefined;
      return width ? [{ ...column, width, computedWidth: width, flex: 0 }] : [];
    });
    if (restored.length > 0) api.updateColumns(restored);
  }, [apiRef, gridColumns]);

  const autoKey = gridColumns
    .filter((c) => c.flex != null && !fillKey.split('|').includes(c.field))
    .map((c) => c.field)
    .join('|');

  useEffect(() => {
    userResized.current = false;
  }, [rows, paginationModel]);

  useEffect(() => {
    if (refreshing || !autoKey) return;
    const frame = requestAnimationFrame(() => {
      if (userResized.current) return;
      void apiRef.current
        ?.autosizeColumns({
          columns: autoKey.split('|'),
          includeHeaders: true,
          includeOutliers: true,
          expand: true,
        })
        .then(rememberWidths);
    });
    return () => cancelAnimationFrame(frame);
  }, [apiRef, autoKey, refreshing, rows, paginationModel, sortModel, rememberWidths]);

  const collectRows = (): ExportTable | null => {
    const api = apiRef.current;
    if (!api) return null;
    const visible = gridVisibleColumnDefinitionsSelector(apiRef as never).filter(
      (c) => !c.disableExport,
    );
    const entries = gridFilteredSortedRowEntriesSelector(apiRef as never);
    return {
      headers: visible.map((c) => c.headerName || c.field),
      rows: entries.map((entry) =>
        visible.map((col) =>
          toExportValue(api.getRowFormattedValue(entry.model as GridRow<TData>, col)),
        ),
      ),
    };
  };

  const renderGridToolbar = () =>
    renderToolbar(
      <>
        <ColumnsPanelTrigger render={<ToolbarButton render={<Button variant="outline" />} />}>
          <Columns3 size={16} />
          Colunas
        </ColumnsPanelTrigger>
        {renderExport(collectRows)}
      </>,
    );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 240 }}>
      <DataGrid<GridRow<TData>>
        apiRef={apiRef}
        rows={rows}
        columns={gridColumns}
        localeText={{
          ...LOCALE_TEXT,
          noRowsLabel: emptyMessage,
          noResultsOverlayLabel: emptyMessage,
        }}
        loading={refreshing}
        showToolbar
        slots={{ toolbar: GridToolbar as never }}
        slotProps={{
          toolbar: { render: renderGridToolbar } as never,
          loadingOverlay: { variant: 'skeleton', noRowsVariant: 'skeleton' },
          pagination: { showFirstButton: true, showLastButton: true },
          // Landmark de navegação, igual à paginação dos cards.
          basePagination: { material: { component: 'nav', 'aria-label': 'Paginação' } } as never,
        }}
        pagination
        paginationMode={manual ? 'server' : 'client'}
        rowCount={manual ? totalCount : undefined}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
        sortingMode={manual ? 'server' : 'client'}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        disableColumnFilter
        disableRowSelectionOnClick
        onColumnResize={() => {
          userResized.current = true;
          rememberWidths();
        }}
        getRowHeight={() => 'auto'}
        getRowClassName={(params) => {
          const tone = getRowTone?.(params.row.original);
          return [
            onRowClick ? 'data-table-clickable-row' : '',
            tone ? `data-table-row-${tone}` : '',
          ].join(' ');
        }}
        onRowClick={(params, event) => {
          if (!onRowClick) return;
          if ((event.target as HTMLElement).closest(INTERACTIVE_SELECTOR)) return;
          // Menus abertos pela linha sobem pelo React, não pelo DOM.
          if (!(event.currentTarget as HTMLElement).contains(event.target as Node)) return;
          onRowClick(params.row.original);
        }}
        columnBufferPx={4000}
        sx={gridSx as never}
      />
    </Box>
  );
}
