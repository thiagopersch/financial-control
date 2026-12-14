'use client';

import { usePeriodTransition } from '@/components/period-transition';
import { type ListSort, parseSort, serializeSort, SORT_PARAM } from '@/lib/utils/sort';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface UseServerTableOptions {
  page: number;
  pageSize: number;
  totalCount: number;
  /** Colunas que o backend sabe ordenar. */
  sortable?: readonly string[];
}

/**
 * Paginação e ordenação de uma listagem renderizada no servidor: ficam na URL e a
 * navegação roda numa transition, então a tabela antiga continua em tela (com
 * `refreshing`) até a nova chegar. Espalhe o retorno no `DataTable`.
 */
export function useServerTable({
  page,
  pageSize,
  totalCount,
  sortable = [],
}: UseServerTableOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isPending, startPeriodTransition } = usePeriodTransition();

  const navigate = (change: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams);
    change(params);
    const query = params.toString();
    startPeriodTransition(() =>
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false }),
    );
  };

  return {
    manualPagination: {
      page,
      pageSize,
      totalCount,
      onPageChange: (next: number) => navigate((params) => params.set('page', String(next))),
      onPageSizeChange: (size: number) =>
        navigate((params) => {
          params.set('pageSize', String(size));
          params.set('page', '1');
        }),
    },
    sort: parseSort(searchParams.get(SORT_PARAM), sortable),
    sortableColumns: sortable,
    onSortChange: (next: ListSort | undefined) =>
      navigate((params) => {
        if (next) params.set(SORT_PARAM, serializeSort(next));
        else params.delete(SORT_PARAM);
        params.delete('page');
      }),
    refreshing: isPending,
  };
}
