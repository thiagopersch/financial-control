'use client';

import { SearchInput } from '@/components/search';
import { Button } from '@/components/ui/button';
import Collapse from '@mui/material/Collapse';
import { SlidersHorizontal } from 'lucide-react';

export interface DataTableSearch {
  searchParams: URLSearchParams;
  onSearch: (value: string) => void;
  placeholder?: string;
}

interface DataTableToolbarProps {
  search?: DataTableSearch;
  hasFilterPanel: boolean;
  hasActiveFilters: boolean;
  filtersOpen: boolean;
  onToggleFilters: () => void;
  /** Ferramentas da própria tabela (colunas, exportar). */
  tools?: React.ReactNode;
  /** Ações da página (criar, transferir...). */
  actions?: React.ReactNode;
}

/** Busca, filtros e ações. Abaixo de 768px a busca ocupa a primeira linha. */
export function DataTableToolbar({
  search,
  hasFilterPanel,
  hasActiveFilters,
  filtersOpen,
  onToggleFilters,
  tools,
  actions,
}: DataTableToolbarProps) {
  return (
    <div className="flex flex-row flex-wrap items-center gap-2">
      {search && (
        <div className="w-full md:w-auto">
          <SearchInput
            searchParams={search.searchParams}
            handleSearch={search.onSearch}
            placeholder={search.placeholder}
          />
        </div>
      )}
      {hasFilterPanel && (
        <Button
          type="button"
          variant={hasActiveFilters ? 'default' : 'outline'}
          className="max-md:flex-auto"
          aria-pressed={filtersOpen}
          onClick={onToggleFilters}
        >
          <SlidersHorizontal />
          Filtros
        </Button>
      )}
      <div className="hidden flex-1 md:block" />
      <div className="flex flex-wrap items-center gap-2 empty:hidden max-md:flex-auto max-md:*:flex-auto">
        {tools}
        {actions}
      </div>
    </div>
  );
}

/** Abre e fecha a caixa de filtros; fechada, nada fica montado. */
export function FilterPanelCollapse({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  return (
    <Collapse
      in={open}
      timeout={250}
      unmountOnExit
      sx={{
        mt: '0 !important',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none !important' },
      }}
    >
      <div className="pt-2">{children}</div>
    </Collapse>
  );
}
