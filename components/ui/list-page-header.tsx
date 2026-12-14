'use client';

import { SearchInput } from '@/components/search';
import { Button } from '@/components/ui/button';
import { Plus, SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';

interface ListPageHeaderProps {
  /** Omit when the page title is rendered by a parent (e.g. a server component). */
  title?: string;
  description?: string;
  /** Rendered next to the title/description (e.g. a MonthSelector). */
  headerActions?: ReactNode;
  /** Sem `onSearch` só o bloco do título é exibido (a tabela tem a própria barra). */
  showControls?: boolean;
  searchParams?: URLSearchParams;
  onSearch?: (value: string) => void;
  /** Rendered next to the search input, always visible (no toggle) — e.g. a plain type Select. */
  inlineFilters?: ReactNode;

  showFilterToggle?: boolean;
  hasActiveFilters?: boolean;
  showFilters?: boolean;
  onToggleFilters?: () => void;
  filtersPanel?: ReactNode;

  canCreate?: boolean;
  createLabel?: string;
  onCreate?: () => void;
  /** Rendered instead of the default create Button, when the module needs custom actions. */
  createActions?: ReactNode;

  paginationSlotRef?: (node: HTMLDivElement | null) => void;
  /** Extra content rendered after the create button/pagination slot (e.g. multiple pagination slots). */
  extraActions?: ReactNode;
}

export function ListPageHeader({
  title,
  description,
  headerActions,
  showControls = true,
  searchParams,
  onSearch,
  inlineFilters,
  showFilterToggle = true,
  hasActiveFilters = false,
  showFilters = false,
  onToggleFilters,
  filtersPanel,
  canCreate = true,
  createLabel = 'Novo',
  onCreate,
  createActions,
  paginationSlotRef,
  extraActions,
}: ListPageHeaderProps) {
  return (
    <div className="space-y-4">
      {(title || headerActions) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {title ? (
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
              {description && <p className="text-muted-foreground">{description}</p>}
            </div>
          ) : (
            <div />
          )}
          {headerActions}
        </div>
      )}

      {showControls && onSearch && searchParams && (
        <>
          <div className="flex flex-row flex-wrap items-center gap-2">
            <div className="flex w-full flex-row flex-wrap items-center gap-2 md:w-auto">
              <div className="w-full md:w-auto">
                <SearchInput searchParams={searchParams} handleSearch={onSearch} />
              </div>
              {inlineFilters}
              {showFilterToggle && (
                <Button
                  type="button"
                  variant={hasActiveFilters ? 'default' : 'outline'}
                  aria-pressed={showFilters}
                  onClick={onToggleFilters}
                  className="shrink-0 max-md:flex-auto"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filtros
                </Button>
              )}
            </div>

            <div className="hidden flex-1 md:block" />
            <div className="flex flex-wrap items-center gap-2 empty:hidden max-md:flex-auto max-md:*:flex-auto">
              {createActions}
              {!createActions && canCreate && onCreate && (
                <Button onClick={onCreate}>
                  <Plus /> {createLabel}
                </Button>
              )}
              {paginationSlotRef && <div ref={paginationSlotRef} className="w-full md:w-auto" />}
              {extraActions}
            </div>
          </div>

          {showFilters && filtersPanel}
        </>
      )}
    </div>
  );
}
