import { listOrderBy, parseSort, serializeSort } from '@/lib/utils/sort';
import { describe, expect, it } from 'vitest';

const ALLOWED = ['name', 'category'] as const;

describe('parseSort', () => {
  it('lê campo e direção', () => {
    expect(parseSort('name:desc', ALLOWED)).toEqual({ field: 'name', direction: 'desc' });
    expect(serializeSort({ field: 'name', direction: 'desc' })).toBe('name:desc');
  });

  it('ignora campos fora da lista e cai em asc para direção inválida', () => {
    expect(parseSort('password:asc', ALLOWED)).toBeUndefined();
    expect(parseSort(undefined, ALLOWED)).toBeUndefined();
    expect(parseSort('name:drop', ALLOWED)).toEqual({ field: 'name', direction: 'asc' });
  });
});

describe('listOrderBy', () => {
  it('usa o padrão sem ordenação', () => {
    expect(listOrderBy(undefined, { name: 'asc' })).toEqual([{ name: 'asc' }]);
  });

  it('acrescenta o desempate por id e respeita colunas de relação', () => {
    expect(listOrderBy({ field: 'name', direction: 'desc' }, { name: 'asc' })).toEqual([
      { name: 'desc' },
      { id: 'asc' },
    ]);
    expect(
      listOrderBy<object>(
        { field: 'category', direction: 'asc' },
        {},
        {
          category: (direction) => ({ category: { name: direction } }),
        },
      ),
    ).toEqual([{ category: { name: 'asc' } }, { id: 'asc' }]);
  });
});
