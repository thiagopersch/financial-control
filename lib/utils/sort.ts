export type SortDirection = 'asc' | 'desc';

export interface ListSort<TField extends string = string> {
  field: TField;
  direction: SortDirection;
}

/** Param de URL da ordenação (`?sort=campo:asc`). */
export const SORT_PARAM = 'sort';

/**
 * Lê `campo:direção`. Só aceita campos da lista permitida: o valor vem da URL e
 * vira `orderBy` no banco.
 */
export function parseSort<TField extends string>(
  value: string | null | undefined,
  allowed: readonly TField[],
): ListSort<TField> | undefined {
  if (!value) return undefined;
  const [field, direction] = value.split(':');
  if (!allowed.includes(field as TField)) return undefined;
  return { field: field as TField, direction: direction === 'desc' ? 'desc' : 'asc' };
}

export function serializeSort(sort: ListSort) {
  return `${sort.field}:${sort.direction}`;
}

/**
 * `orderBy` do Prisma para a ordenação escolhida, com `id` como desempate estável
 * entre páginas. `custom` cobre colunas que não são um campo direto (relações).
 */
export function listOrderBy<TOrderBy extends object>(
  sort: ListSort | undefined,
  fallback: TOrderBy | TOrderBy[],
  custom: Partial<Record<string, (direction: SortDirection) => TOrderBy>> = {},
): TOrderBy[] {
  if (!sort) return [fallback].flat() as TOrderBy[];
  const primary = custom[sort.field]?.(sort.direction) ?? { [sort.field]: sort.direction };
  return [primary, { id: 'asc' }] as TOrderBy[];
}
