'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  type ExportFormat,
  type ExportTable,
  type ExportValue,
  exportRowsAsCsv,
  exportRowsAsPdf,
  exportRowsAsXlsx,
} from '@/lib/table-export';
import { showError } from '@/lib/utils/toast';
import { Download, FileDown, FileSpreadsheet, FileText } from 'lucide-react';

function exportFileName() {
  const base = window.location.pathname.split('/').filter(Boolean).join('-');
  return `${base || 'export'}-${new Date().toISOString().slice(0, 10)}`;
}

export function toExportValue(value: unknown): ExportValue {
  if (value instanceof Date || typeof value === 'number') return value;
  return value == null ? '' : String(value);
}

export function DataTableExportMenu({
  collect,
  onExport,
  currentPageOnly,
}: {
  collect: () => ExportTable | null;
  onExport?: (format: ExportFormat) => void;
  currentPageOnly: boolean;
}) {
  const run = async (format: ExportFormat) => {
    if (onExport) return onExport(format);
    const table = collect();
    if (!table) return;
    try {
      if (format === 'csv') exportRowsAsCsv(table, exportFileName());
      else if (format === 'xlsx') await exportRowsAsXlsx(table, exportFileName());
      else {
        const title = document.querySelector('main h1, main h2')?.textContent?.trim();
        await exportRowsAsPdf(table, exportFileName(), title || 'Relatório');
      }
    } catch {
      showError('Erro ao exportar', 'Não foi possível gerar o arquivo.');
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline">
          <Download />
          Exportar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {currentPageOnly && !onExport && <DropdownMenuLabel>Página atual</DropdownMenuLabel>}
        <DropdownMenuItem onClick={() => run('csv')}>
          <FileText className="mr-2 h-4 w-4" /> CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => run('xlsx')}>
          <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel (XLSX)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => run('pdf')}>
          <FileDown className="mr-2 h-4 w-4" /> PDF
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
