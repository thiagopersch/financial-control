export interface TransactionExportRow {
  date: string;
  competence: string;
  type: string;
  categoryName: string;
  supplierName: string | null;
  amount: number;
  status: string;
  paidBy: string | null;
  notes: string | null;
}

/** URL do export (CSV por padrão) com os mesmos filtros e período da listagem. */
export function transactionExportUrl(filters: URLSearchParams, format?: 'json') {
  const params = new URLSearchParams(filters);
  if (format) params.set('format', format);
  return `/api/transactions/export?${params.toString()}`;
}

/** Todas as transações filtradas (não só a página em tela). */
export async function getTransactionsExport(
  filters: URLSearchParams,
): Promise<TransactionExportRow[]> {
  const response = await fetch(transactionExportUrl(filters, 'json'));
  if (!response.ok) throw new Error('Falha ao exportar transações');
  const data: { transactions?: TransactionExportRow[] } = await response.json();
  return data.transactions ?? [];
}
