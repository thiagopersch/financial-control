'use client';

import { getTransactionsExport, transactionExportUrl } from '@/lib/queries/transactions-client';
import { type ExportFormat, exportRowsAsPdf, exportRowsAsXlsx } from '@/lib/table-export';
import { showError, showSuccess } from '@/lib/utils/toast';

const STATUS_LABELS: Record<string, string> = {
  PAID: 'Pago',
  PENDING: 'Pendente',
  OVERDUE: 'Atrasado',
};
const TYPE_LABELS: Record<string, string> = {
  INCOME: 'Receita',
  EXPENSE: 'Despesa',
  TRANSFER: 'Transferência',
};
const HEADERS = [
  'Vencimento',
  'Competência',
  'Tipo',
  'Categoria',
  'Fornecedor',
  'Valor',
  'Status',
  'Pago por',
  'Observações',
];

/** Exporta todas as transações dos filtros atuais em CSV, Excel ou PDF. */
export function useTransactionExport(filters: URLSearchParams) {
  return async (format: ExportFormat) => {
    if (format === 'csv') {
      const link = document.createElement('a');
      link.href = transactionExportUrl(filters);
      link.download = '';
      link.click();
      showSuccess('Exportação iniciada!', 'O download do arquivo CSV foi iniciado.');
      return;
    }

    try {
      const transactions = await getTransactionsExport(filters);
      if (transactions.length === 0) {
        showError('Nenhuma transação para exportar');
        return;
      }
      const table = {
        headers: HEADERS,
        rows: transactions.map((t) => [
          t.date,
          t.competence,
          TYPE_LABELS[t.type] ?? t.type,
          t.categoryName,
          t.supplierName ?? '',
          t.amount,
          STATUS_LABELS[t.status] ?? t.status,
          t.paidBy ?? '',
          t.notes ?? '',
        ]),
      };
      const fileName = `transacoes-${new Date().toISOString().split('T')[0]}`;
      if (format === 'xlsx') await exportRowsAsXlsx(table, fileName);
      else await exportRowsAsPdf(table, fileName, 'Transações Financeiras');
      showSuccess('Exportação concluída!', 'O arquivo foi baixado.');
    } catch {
      showError('Erro ao exportar', 'Não foi possível exportar o arquivo.');
    }
  };
}
