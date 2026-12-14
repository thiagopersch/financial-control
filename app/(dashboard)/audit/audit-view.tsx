'use client';

import { useDebouncedValue } from '@/hooks/use-debounced-value';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePersistedPageFilters } from '@/hooks/use-persisted-page-filters';
import {
  NOTIFICATION_CHANNEL_LABELS,
  NOTIFICATION_TYPE_LABELS,
} from '@/lib/notification-templates/labels';
import { useAuditLogs, type AuditLog } from '@/lib/queries/audit';
import { formatFieldLabel } from '@/lib/utils/field-labels';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Calendar,
  ScrollText,
  Search,
  Trash2,
  User,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { MultiSelect } from '@/components/ui/multi-select';
import { parseMultiParam, serializeMultiParam } from '@/lib/utils/filter-params';

const actionLabels: Record<string, string> = {
  CREATE: 'Criação',
  UPDATE: 'Atualização',
  DELETE: 'Exclusão',
  LOGIN: 'Login',
};

const entityLabels: Record<string, string> = {
  Account: 'Conta',
  Transaction: 'Transação',
  Category: 'Categoria',
  Debt: 'Dívida',
  Budget: 'Orçamento',
  User: 'Usuário',
  CreditCard: 'Cartão de Crédito',
  CostCenter: 'Centro de Custo',
  Supplier: 'Fornecedor',
  Goal: 'Meta',
  ConditionalRule: 'Regra de Automação',
  PermissionProfile: 'Perfil de Permissão',
  NotificationTemplate: 'Template de Notificação',
  PaymentMethod: 'Meio de Pagamento',
  Invoice: 'Fatura',
};

const ID_FIELDS = new Set([
  'categoryId',
  'accountId',
  'fromAccountId',
  'toAccountId',
  'supplierId',
  'costCenterId',
  'parentTransactionId',
  'permissionProfileId',
  'creditCardId',
  'debtId',
  'paymentMethodId',
]);

function formatLabel(key: string): string {
  return formatFieldLabel(key);
}

function formatFieldValue(key: string, val: unknown, names: Record<string, string>): string {
  if (val === null || val === undefined) return '-';
  if (typeof val === 'boolean') return val ? 'Sim' : 'Não';
  if (ID_FIELDS.has(key) && typeof val === 'string') {
    return names[val] || val;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '-';
    return val
      .map((item) => (typeof item === 'string' ? names[item] || item : String(item)))
      .join(', ');
  }
  if (key === 'channel') {
    return NOTIFICATION_CHANNEL_LABELS[val as string] || String(val);
  }
  if (
    key === 'amount' ||
    key === 'currentValue' ||
    key === 'initialValue' ||
    key === 'targetAmount' ||
    key === 'currentAmount' ||
    key === 'installmentValue' ||
    key === 'minimumPayment' ||
    key === 'interestRate' ||
    key === 'limit' ||
    key === 'initialBalance'
  ) {
    const num = Number(val);
    if (!isNaN(num)) {
      return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
  }
  if (
    key === 'date' ||
    key === 'dueDate' ||
    key === 'createdAt' ||
    key === 'updatedAt' ||
    key === 'deadline' ||
    key === 'startDate'
  ) {
    const d = new Date(val as string);
    if (!isNaN(d.getTime())) {
      return d.toLocaleString('pt-BR');
    }
  }
  if (key === 'type') {
    if (val === 'INCOME') return 'Receita';
    if (val === 'EXPENSE') return 'Despesa';
    if (typeof val === 'string' && NOTIFICATION_TYPE_LABELS[val])
      return NOTIFICATION_TYPE_LABELS[val];
  }
  if (key === 'status') {
    if (val === 'PAID') return 'Pago';
    if (val === 'PENDING') return 'Pendente';
    if (val === 'OVERDUE') return 'Atrasado';
  }
  if (key === 'calculationType') {
    if (val === 'TOTAL_DIVIDED') return 'Dividir Total';
    if (val === 'FIXED_INSTALLMENT') return 'Valor Fixo';
  }
  if (key === 'firstInstallmentMonth') {
    if (val === 'CURRENT') return 'Este Mês';
    if (val === 'NEXT') return 'Próximo Mês';
  }
  if (key === 'frequency') {
    if (val === 'DAILY') return 'Diário';
    if (val === 'WEEKLY') return 'Semanal';
    if (val === 'MONTHLY') return 'Mensal';
    if (val === 'BUSINESS_DAYS') return 'Dias Úteis';
  }
  if (key === 'recurrenceType') {
    if (val === 'CONTINUOUS') return 'Contínua';
    if (val === 'INSTALLMENTS') return 'Parcelada';
  }
  return String(val);
}

export function AuditView() {
  const [search, setSearch] = useState('');
  const [filterEntity, setFilterEntity] = useState<string[]>([]);
  const [filterAction, setFilterAction] = useState<string[]>([]);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  usePersistedPageFilters(
    'audit',
    {
      search,
      filterEntity: serializeMultiParam(filterEntity),
      filterAction: serializeMultiParam(filterAction),
    },
    (saved) => {
      if (saved.search !== undefined) setSearch(saved.search);
      setFilterEntity(parseMultiParam(saved.filterEntity));
      setFilterAction(parseMultiParam(saved.filterAction));
    },
  );

  const { logs, names, availableActions, isLoading } = useAuditLogs({
    entity: serializeMultiParam(filterEntity),
    action: serializeMultiParam(filterAction),
  });

  const entities = useMemo(
    () =>
      Object.keys(entityLabels).sort((a, b) =>
        entityLabels[a].localeCompare(entityLabels[b], 'pt-BR'),
      ),
    [],
  );
  const actions = useMemo(() => availableActions, [availableActions]);

  // Busca com debounce: filtra 300ms depois da última tecla, não a cada uma.
  const debouncedSearch = useDebouncedValue(search, 300).toLowerCase();
  const filteredLogs = logs.filter((log) =>
    debouncedSearch
      ? log.action.toLowerCase().includes(debouncedSearch) ||
        log.entity.toLowerCase().includes(debouncedSearch) ||
        log.user.name?.toLowerCase().includes(debouncedSearch) ||
        log.user.email.toLowerCase().includes(debouncedSearch)
      : true,
  );

  const getActionBadge = (action: string) => {
    if (action.includes('CREATE')) return <Badge variant="income">Criação</Badge>;
    if (action.includes('UPDATE')) return <Badge variant="pending">Atualização</Badge>;
    if (action.includes('DELETE')) return <Badge variant="expense">Exclusão</Badge>;
    if (action.includes('LOGIN')) return <Badge variant="neutral">Login</Badge>;
    return <Badge>Outros</Badge>;
  };

  const columns: ColumnDef<AuditLog>[] = [
    {
      accessorKey: 'action',
      header: 'Ação',
      meta: { exportValue: (log) => actionLabels[log.action] || log.action },
      cell: ({ row }) => getActionBadge(row.original.action),
    },
    {
      accessorKey: 'entity',
      header: 'Entidade',
      meta: { exportValue: (log) => entityLabels[log.entity] || log.entity },
      cell: ({ row }) => (
        <span className="font-medium">
          {entityLabels[row.original.entity] || row.original.entity}
        </span>
      ),
    },
    {
      id: 'user',
      accessorFn: (log) => log.user.name || log.user.email,
      header: 'Usuário',
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.user.name || row.original.user.email}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Data',
      meta: { exportValue: (log) => new Date(log.createdAt).toLocaleString('pt-BR') },
      cell: ({ row }) => (
        <div className="text-muted-foreground flex items-center gap-1 whitespace-nowrap">
          <Calendar className="h-3.5 w-3.5" />
          {new Date(row.original.createdAt).toLocaleString('pt-BR')}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Log de Auditoria</h1>
        <p className="text-muted-foreground">Histórico de todas as ações realizadas no sistema</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
          <Input
            placeholder="Buscar por ação, entidade ou usuário..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <MultiSelect
          className="sm:w-64"
          options={entities.map((e) => ({ value: e, label: entityLabels[e] || e }))}
          value={filterEntity}
          onValueChange={setFilterEntity}
          placeholder="Todas as entidades"
          maxVisibleChips={1}
        />
        <MultiSelect
          className="sm:w-64"
          options={actions.map((a) => ({ value: a, label: actionLabels[a] || a }))}
          value={filterAction}
          onValueChange={setFilterAction}
          placeholder="Todas as ações"
          maxVisibleChips={1}
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-muted h-12 animate-pulse rounded-lg" />
          ))}
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <ScrollText className="text-muted-foreground mb-4 h-12 w-12" />
          <h3 className="text-lg font-semibold">Nenhum registro</h3>
          <p className="text-muted-foreground mt-2 text-center">
            Não foram encontradas ações com os filtros selecionados
          </p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredLogs}
          searchable={false}
          emptyMessage="Nenhum registro encontrado."
          onRowClick={setSelectedLog}
        />
      )}

      <Dialog open={!!selectedLog} onOpenChange={(open) => !open && setSelectedLog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detalhes da Auditoria</DialogTitle>
            <DialogDescription>Informações completas do registro de auditoria</DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <DialogBody className="pr-4">
              <div className="space-y-6">
                {selectedLog.action === 'DELETE' && (
                  <Alert variant="destructive">
                    <Trash2 className="h-5 w-5" />
                    <AlertDescription>Registro excluído</AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                      Ação
                    </p>
                    <div className="mt-1">{getActionBadge(selectedLog.action)}</div>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                      Entidade
                    </p>
                    <p className="mt-1 font-medium">
                      {entityLabels[selectedLog.entity] || selectedLog.entity}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                      Usuário
                    </p>
                    <p className="mt-1 flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {selectedLog.user.name || selectedLog.user.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                      Data
                    </p>
                    <p className="mt-1 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(selectedLog.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>

                {selectedLog.entityId && (
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                      Registro
                    </p>
                    <p className="mt-1 font-medium">
                      {names[selectedLog.entityId] || selectedLog.entityId}
                    </p>
                  </div>
                )}

                {(selectedLog.oldValue || selectedLog.newValue) && (
                  <div>
                    <p className="text-muted-foreground mb-3 text-xs font-semibold tracking-wider uppercase">
                      {selectedLog.action === 'UPDATE'
                        ? 'Alterações detectadas'
                        : selectedLog.action === 'DELETE'
                          ? 'Dados do registro excluído'
                          : 'Dados do registro'}
                    </p>
                    {selectedLog.action === 'UPDATE' &&
                    selectedLog.oldValue &&
                    selectedLog.newValue ? (
                      <DiffView
                        oldValue={selectedLog.oldValue}
                        newValue={selectedLog.newValue}
                        names={names}
                      />
                    ) : selectedLog.action === 'DELETE' && selectedLog.oldValue ? (
                      <div className="rounded-lg border border-[var(--mui-palette-expense-main)]/30 bg-[rgba(var(--mui-palette-expense-mainChannel)/0.06)] p-4">
                        <div className="space-y-1.5">
                          {formatDetailedEntries(selectedLog.oldValue, names)}
                        </div>
                      </div>
                    ) : selectedLog.newValue ? (
                      <div className="rounded-lg border border-[var(--mui-palette-paid-main)]/30 bg-[rgba(var(--mui-palette-paid-mainChannel)/0.06)] p-4">
                        <div className="space-y-1.5">
                          {formatDetailedEntries(selectedLog.newValue, names)}
                        </div>
                      </div>
                    ) : selectedLog.oldValue ? (
                      <div className="rounded-lg border border-[var(--mui-palette-expense-main)]/30 bg-[rgba(var(--mui-palette-expense-mainChannel)/0.06)] p-4">
                        <div className="space-y-1.5">
                          {formatDetailedEntries(selectedLog.oldValue, names)}
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </DialogBody>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DiffView({
  oldValue,
  newValue,
  names,
}: {
  oldValue: any;
  newValue: any;
  names: Record<string, string>;
}) {
  const allKeys = useMemo(() => {
    const keys = new Set<string>();
    if (oldValue && typeof oldValue === 'object') {
      Object.keys(oldValue).forEach((k) => keys.add(k));
    }
    if (newValue && typeof newValue === 'object') {
      Object.keys(newValue).forEach((k) => keys.add(k));
    }
    return Array.from(keys);
  }, [oldValue, newValue]);

  const changedKeys = useMemo(() => {
    const changed = new Set<string>();
    for (const key of allKeys) {
      if (String(oldValue?.[key] ?? '') !== String(newValue?.[key] ?? '')) {
        changed.add(key);
      }
    }
    return changed;
  }, [allKeys, oldValue, newValue]);

  const changedEntries = allKeys.filter((k) => changedKeys.has(k));
  const unchangedEntries = allKeys.filter((k) => !changedKeys.has(k));
  const [showUnchanged, setShowUnchanged] = useState(false);

  if (changedEntries.length === 0) {
    return (
      <div className="rounded-lg border border-[var(--mui-palette-paid-main)]/30 bg-[rgba(var(--mui-palette-paid-mainChannel)/0.06)] p-4">
        <div className="space-y-1.5">{formatDetailedEntries(newValue || oldValue, names)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px]">Campo</TableHead>
              <TableHead className="w-1/2">
                <span className="flex items-center gap-1 text-[var(--mui-palette-expense-main)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--mui-palette-expense-main)]" />
                  Valor Anterior
                </span>
              </TableHead>
              <TableHead className="w-1/2">
                <span className="flex items-center gap-1 text-[var(--mui-palette-paid-main)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--mui-palette-paid-main)]" />
                  Novo Valor
                </span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {changedEntries.map((key) => (
              <TableRow
                key={key}
                className="bg-[rgba(var(--mui-palette-expense-mainChannel)/0.04)]"
              >
                <TableCell className="font-medium">{formatLabel(key)}</TableCell>
                <TableCell className="text-[var(--mui-palette-expense-main)] line-through decoration-2">
                  {formatFieldValue(key, oldValue?.[key], names)}
                </TableCell>
                <TableCell className="font-medium text-[var(--mui-palette-paid-main)]">
                  {formatFieldValue(key, newValue?.[key], names)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {unchangedEntries.length > 0 && (
        <div>
          <button
            onClick={() => setShowUnchanged(!showUnchanged)}
            className="text-muted-foreground flex items-center gap-1 text-xs font-medium hover:underline"
          >
            {showUnchanged ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
            {unchangedEntries.length} campo(s) não alterado(s)
          </button>
          {showUnchanged && (
            <div className="border-muted bg-muted/30 mt-2 rounded-lg border p-4">
              <div className="space-y-1.5">
                {unchangedEntries.map((key) => (
                  <div key={key} className="flex justify-between gap-2 text-sm">
                    <span className="text-muted-foreground shrink-0">{formatLabel(key)}:</span>
                    <span className="text-right font-medium">
                      {formatFieldValue(key, newValue?.[key] ?? oldValue?.[key], names)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function formatDetailedEntries(value: any, names: Record<string, string>): React.ReactNode {
  if (!value) return <span className="text-muted-foreground text-sm">-</span>;
  if (typeof value === 'object' && !Array.isArray(value)) {
    const entries = Object.entries(value);
    if (entries.length === 0) return <span className="text-muted-foreground text-sm">-</span>;
    return entries.map(([key, val]) => {
      return (
        <div key={key} className="flex justify-between gap-2 text-sm">
          <span className="text-muted-foreground shrink-0">{formatLabel(key)}:</span>
          <span className="text-right font-medium">{formatFieldValue(key, val, names)}</span>
        </div>
      );
    });
  }
  return <span className="text-sm">{String(value)}</span>;
}
