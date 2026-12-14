import type { ColumnDef } from '@tanstack/react-table';

/** Dicas de layout por coluna (`meta`), lidas pelo `DataTable`. */
declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- assinatura genérica do TanStack
  interface ColumnMeta<TData, TValue> {
    width?: number;
    minWidth?: number;
    flex?: number;
    align?: 'left' | 'right' | 'center';
    /** Explicação exibida ao passar o mouse no título. */
    description?: string;
    /** Ocupa a largura que sobra em vez de ser medida pelo conteúdo (textos longos). */
    fill?: boolean;
    /** Valor simples para colunas que só renderizam célula: usado na exportação e na busca. */
    exportValue?: (row: TData) => unknown;
  }
}

export type AnyColumn<TData> = ColumnDef<TData, unknown> & {
  accessorKey?: string;
  accessorFn?: (row: TData, index: number) => unknown;
};

export type ColumnGetters<TData> = Map<string, (row: TData, index: number) => unknown>;

export type SortState = { field: string; direction: 'asc' | 'desc' };

export function columnId<TData>(col: AnyColumn<TData>): string {
  return col.id ?? String(col.accessorKey ?? '');
}

function readPath(obj: unknown, path: string): unknown {
  let current = obj;
  for (const key of path.split('.')) {
    if (current == null) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

export function buildGetters<TData>(columns: AnyColumn<TData>[]): ColumnGetters<TData> {
  const getters: ColumnGetters<TData> = new Map();
  for (const col of columns) {
    const id = columnId(col);
    if (col.accessorFn) getters.set(id, col.accessorFn);
    else if (col.accessorKey) {
      const key = String(col.accessorKey);
      getters.set(id, (row) => readPath(row, key));
    }
  }
  return getters;
}

export function compareValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' });
}

export function normalizeText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** Renderiza a célula TanStack de uma linha (um `CellContext` mínimo, usado na grade e nos cards). */
export function renderColumnCell<TData>(
  col: AnyColumn<TData>,
  getters: ColumnGetters<TData>,
  row: { id: string; index: number; original: TData },
): React.ReactNode {
  const id = columnId(col);
  const getValue = () =>
    getters.get(id)?.(row.original, row.index) ?? col.meta?.exportValue?.(row.original);
  if (col.cell == null) {
    const value = getValue();
    return value == null ? '' : String(value);
  }
  if (typeof col.cell !== 'function') return col.cell;
  const context = {
    getValue,
    renderValue: getValue,
    row: {
      id: row.id,
      index: row.index,
      original: row.original,
      getValue: (key: string) => getters.get(key)?.(row.original, row.index),
    },
    column: { id },
    cell: { id: `${row.id}_${id}` },
    table: {},
  };
  return (col.cell as (ctx: unknown) => React.ReactNode)(context);
}
