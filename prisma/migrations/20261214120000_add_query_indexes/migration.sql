-- Busca textual (ILIKE) com índice.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateIndex
CREATE INDEX "AuditLog_workspaceId_createdAt_idx" ON "AuditLog"("workspaceId", "createdAt");

-- CreateIndex
CREATE INDEX "BankAccount_workspaceId_idx" ON "BankAccount"("workspaceId");

-- CreateIndex
CREATE INDEX "CategorizationRule_workspaceId_idx" ON "CategorizationRule"("workspaceId");

-- CreateIndex
CREATE INDEX "ConditionalRule_workspaceId_idx" ON "ConditionalRule"("workspaceId");

-- CreateIndex
CREATE INDEX "CustomReport_workspaceId_idx" ON "CustomReport"("workspaceId");

-- CreateIndex
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "PermissionProfilePermission_permissionId_idx" ON "PermissionProfilePermission"("permissionId");

-- CreateIndex
CREATE INDEX "RecurringTransaction_workspaceId_idx" ON "RecurringTransaction"("workspaceId");

-- CreateIndex
CREATE INDEX "Supplier_name_idx" ON "Supplier" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Transaction_workspaceId_createdAt_idx" ON "Transaction"("workspaceId", "createdAt");

-- CreateIndex
CREATE INDEX "Transaction_workspaceId_type_status_idx" ON "Transaction"("workspaceId", "type", "status");

-- CreateIndex
CREATE INDEX "Transaction_supplierId_idx" ON "Transaction"("supplierId");

-- CreateIndex
CREATE INDEX "Transaction_paymentMethodId_idx" ON "Transaction"("paymentMethodId");

-- CreateIndex
CREATE INDEX "Transaction_costCenterId_idx" ON "Transaction"("costCenterId");

-- CreateIndex
CREATE INDEX "Transaction_invoiceId_idx" ON "Transaction"("invoiceId");

-- CreateIndex
CREATE INDEX "Transaction_recurringTransactionId_idx" ON "Transaction"("recurringTransactionId");

-- CreateIndex
CREATE INDEX "Transaction_parentTransactionId_idx" ON "Transaction"("parentTransactionId");

-- CreateIndex
CREATE INDEX "Transaction_description_idx" ON "Transaction" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Transaction_notes_idx" ON "Transaction" USING GIN ("notes" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Transfer_workspaceId_idx" ON "Transfer"("workspaceId");

-- CreateIndex
CREATE INDEX "Transfer_fromAccountId_idx" ON "Transfer"("fromAccountId");

-- CreateIndex
CREATE INDEX "Transfer_toAccountId_idx" ON "Transfer"("toAccountId");

-- CreateIndex
CREATE INDEX "User_workspaceId_idx" ON "User"("workspaceId");

-- CreateIndex
CREATE INDEX "User_permissionProfileId_idx" ON "User"("permissionProfileId");

