/** Colunas que cada listagem paginada sabe ordenar no banco (ids das colunas da tabela). */
export const SUPPLIER_SORT = [
  'name',
  'personType',
  'document',
  'isActive',
  'contact',
  'address',
] as const;
export const CATEGORY_SORT = ['color', 'name', 'type'] as const;
export const COST_CENTER_SORT = ['name', 'description'] as const;
export const PAYMENT_METHOD_SORT = ['name'] as const;
export const RULE_SORT = ['keyword', 'categoryId'] as const;
export const TRANSACTION_SORT = [
  'name',
  'category.name',
  'account.name',
  'supplier.name',
  'date',
  'competence',
  'amount',
  'status',
  'paidAt',
] as const;
