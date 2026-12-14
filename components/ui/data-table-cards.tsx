'use client';

import { Button } from '@/components/ui/button';
import type { SortState } from '@/components/ui/data-table-columns';
import { PAGE_SIZE_OPTIONS } from '@/lib/constants/pagination';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import TablePagination from '@mui/material/TablePagination';
import TextField from '@mui/material/TextField';
import type { SxProps, Theme } from '@mui/material/styles';
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, Inbox } from 'lucide-react';
import { useState } from 'react';

/**
 * Layout de celular do `DataTable`: um card por registro em vez de uma tabela
 * várias telas mais larga. A coluna que identifica o registro dá o título; as
 * seguintes são listadas e o resto abre em "Ver mais".
 */

/** Ids que identificam um registro, em ordem de preferência. */
const TITLE_IDS = ['name', 'title', 'description'];
const VISIBLE_FIELDS = 4;
const INTERACTIVE_SELECTOR =
  'button, a, input, label, select, textarea, [role=checkbox], [role=menuitem], [role=menu]';

export type CardColumn = { id: string; label: string; kind: 'field' | 'actions' };
export type CardRow<TData> = { id: string; index: number; original: TData };

interface DataTableCardsProps<TData> {
  columns: CardColumn[];
  rows: CardRow<TData>[];
  renderCell: (columnId: string, row: CardRow<TData>) => React.ReactNode;
  sortable: CardColumn[];
  sort?: SortState;
  onSortChange: (sort: SortState) => void;
  onRowClick?: (row: TData) => void;
  getRowSx?: (row: TData) => SxProps<Theme> | undefined;
  loading: boolean;
  emptyMessage: string;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function DataTableCards<TData>({
  columns,
  rows,
  renderCell,
  sortable,
  sort,
  onSortChange,
  onRowClick,
  getRowSx,
  loading,
  emptyMessage,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: DataTableCardsProps<TData>) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const dataColumns = columns.filter((c) => c.kind === 'field');
  const title =
    TITLE_IDS.map((id) => dataColumns.find((c) => c.id === id)).find(Boolean) ?? dataColumns[0];
  const fields = dataColumns.filter((c) => c !== title);
  const actions = columns.find((c) => c.kind === 'actions');
  const sortColumn = sortable.find((c) => c.id === sort?.field);

  const toggleOpen = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div className="space-y-3">
      {sortable.length > 0 && (
        <div className="flex items-center gap-2">
          <TextField
            select
            label="Ordenar por"
            value={sortColumn?.id ?? ''}
            onChange={(e) =>
              onSortChange({ field: e.target.value, direction: sort?.direction ?? 'asc' })
            }
          >
            {sortable.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.label}
              </MenuItem>
            ))}
          </TextField>
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label={
              sort?.direction === 'desc'
                ? 'Ordem decrescente: inverter'
                : 'Ordem crescente: inverter'
            }
            disabled={!sortColumn}
            onClick={() =>
              sort &&
              onSortChange({
                field: sort.field,
                direction: sort.direction === 'asc' ? 'desc' : 'asc',
              })
            }
          >
            {sort?.direction === 'desc' ? <ArrowDown size={16} /> : <ArrowUp size={16} />}
          </Button>
        </div>
      )}

      {loading ? (
        Array.from({ length: 3 }, (_, i) => <Skeleton key={i} variant="rounded" height={144} />)
      ) : rows.length === 0 ? (
        <Paper
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            p: 3,
            color: 'text.secondary',
            typography: 'body2',
          }}
        >
          <Inbox size={28} strokeWidth={1.5} />
          {emptyMessage}
        </Paper>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => {
            const isOpen = open.has(row.id);
            const shown = isOpen ? fields : fields.slice(0, VISIBLE_FIELDS);
            const activate = (target: EventTarget, currentTarget: Element) => {
              if (!onRowClick || (target as HTMLElement).closest(INTERACTIVE_SELECTOR)) return;
              // Cliques em menu/diálogo abertos pelo card sobem pelo React, não pelo DOM.
              if (currentTarget.contains(target as Node)) onRowClick(row.original);
            };
            return (
              <Paper
                component="li"
                key={row.id}
                data-row-id={row.id}
                data-slot="data-card"
                tabIndex={onRowClick ? 0 : undefined}
                onClick={(e: React.MouseEvent<HTMLElement>) => activate(e.target, e.currentTarget)}
                onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
                  if (e.key === 'Enter') activate(e.target, e.currentTarget);
                }}
                sx={[
                  { p: 1.5, minWidth: 0, ...(onRowClick && { cursor: 'pointer' }) },
                  getRowSx?.(row.original) as object,
                ]}
              >
                <div className="flex items-start gap-2">
                  <Box sx={{ minWidth: 0, flex: 1, alignSelf: 'center', fontWeight: 500 }}>
                    {title && renderCell(title.id, row)}
                  </Box>
                  {actions && <div className="shrink-0">{renderCell(actions.id, row)}</div>}
                </div>
                <dl className="mt-2 space-y-1.5 text-sm">
                  {shown.map((c) => (
                    <div
                      key={c.id}
                      className="grid grid-cols-[minmax(0,38%)_minmax(0,1fr)] items-start gap-2"
                    >
                      <Box component="dt" sx={{ typography: 'caption', color: 'text.secondary' }}>
                        {c.label}
                      </Box>
                      <dd className="min-w-0 overflow-hidden break-words">
                        {renderCell(c.id, row)}
                      </dd>
                    </div>
                  ))}
                </dl>
                {fields.length > VISIBLE_FIELDS && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    aria-expanded={isOpen}
                    onClick={() => toggleOpen(row.id)}
                  >
                    {isOpen ? <ChevronUp /> : <ChevronDown />}
                    {isOpen ? 'Ver menos' : `Ver mais (${fields.length - VISIBLE_FIELDS})`}
                  </Button>
                )}
              </Paper>
            );
          })}
        </ul>
      )}

      <TablePagination
        component="nav"
        aria-label="Paginação"
        count={total}
        page={Math.max(0, Math.min(page, Math.ceil(total / pageSize) - 1))}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[...PAGE_SIZE_OPTIONS]}
        onPageChange={(_event, next) => onPageChange(next)}
        onRowsPerPageChange={(event) => onPageSizeChange(Number(event.target.value))}
        labelRowsPerPage="Por página"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
        showFirstButton
        showLastButton
        sx={{
          display: 'block',
          '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'center', px: 0 },
          '& .MuiTablePagination-spacer': { display: 'none' },
        }}
      />
    </div>
  );
}
