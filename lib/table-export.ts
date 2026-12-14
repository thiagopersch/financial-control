/** Exportação no navegador (CSV, Excel e PDF) das linhas exibidas na tabela. */
export type ExportFormat = 'csv' | 'xlsx' | 'pdf';
export type ExportValue = string | number | Date | null | undefined;

export interface ExportTable {
  headers: string[];
  rows: ExportValue[][];
}

export function exportCellText(value: ExportValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toLocaleDateString('pt-BR');
  return String(value);
}

/**
 * Impede que um texto vindo do banco seja interpretado como fórmula ao abrir o
 * CSV numa planilha (CSV injection). Números continuam números.
 */
function neutralizeFormula(value: ExportValue, text: string): string {
  return typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

export function toCsv({ headers, rows }: ExportTable): string {
  const cell = (value: ExportValue) => {
    const text = neutralizeFormula(value, exportCellText(value));
    return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [headers, ...rows].map((row) => row.map(cell).join(';')).join('\r\n');
}

function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** CSV separado por `;` e com BOM UTF-8 (abre certo no Excel em pt-BR). */
export function exportRowsAsCsv(table: ExportTable, fileName: string) {
  download(new Blob(['﻿', toCsv(table)], { type: 'text/csv;charset=utf-8' }), `${fileName}.csv`);
}

export async function exportRowsAsXlsx({ headers, rows }: ExportTable, fileName: string) {
  const XLSX = await import('xlsx');
  const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows.map((r) => r.map((v) => v ?? ''))]);
  sheet['!cols'] = headers.map((header, i) => ({
    wch: Math.min(60, Math.max(header.length, ...rows.map((r) => exportCellText(r[i]).length)) + 2),
  }));
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Dados');
  XLSX.writeFile(book, `${fileName}.xlsx`);
}

export async function exportRowsAsPdf(
  { headers, rows }: ExportTable,
  fileName: string,
  title: string,
) {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt' });
  doc.setFontSize(14);
  doc.text(title, 40, 40);
  doc.setFontSize(9);
  doc.setTextColor(110);
  doc.text(`Gerado em ${new Date().toLocaleString('pt-BR')} · ${rows.length} registro(s)`, 40, 56);
  autoTable(doc, {
    startY: 70,
    head: [headers],
    body: rows.map((row) => row.map(exportCellText)),
    styles: { fontSize: 8, cellPadding: 4, overflow: 'linebreak' },
    headStyles: { fillColor: [0, 122, 85], textColor: 255 },
    margin: { left: 40, right: 40 },
  });
  doc.save(`${fileName}.pdf`);
}
