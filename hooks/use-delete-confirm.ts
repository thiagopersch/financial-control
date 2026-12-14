'use client';

import { showError, showSuccess } from '@/lib/utils/toast';
import { useState } from 'react';

interface DeleteActionResult {
  success: boolean;
  error?: string;
}

interface UseDeleteConfirmOptions<TId> {
  successMessage: string;
  errorMessage: string;
  onSuccess?: (id: TId) => void;
}

/**
 * Confirmação de exclusão com remoção otimista: o diálogo fecha na hora e a lista
 * filtra o item com `isRemoved`; se a action falhar, ele volta.
 */
export function useDeleteConfirm<TId = string>(
  deleteFn: (id: TId) => Promise<DeleteActionResult>,
  { successMessage, errorMessage, onSuccess }: UseDeleteConfirmOptions<TId>,
) {
  const [isOpen, setIsOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<TId | null>(null);
  const [removed, setRemoved] = useState<ReadonlySet<TId>>(() => new Set());

  const requestDelete = (id: TId) => {
    setIdToDelete(id);
    setIsOpen(true);
  };

  const cancel = () => {
    setIsOpen(false);
    setIdToDelete(null);
  };

  const restore = (id: TId) =>
    setRemoved((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });

  const confirmDelete = async () => {
    if (idToDelete == null) return;
    const id = idToDelete;
    cancel();
    setRemoved((current) => new Set(current).add(id));
    try {
      const result = await deleteFn(id);
      if (result.success) {
        showSuccess(successMessage);
        onSuccess?.(id);
      } else {
        restore(id);
        showError(result.error || errorMessage);
      }
    } catch {
      restore(id);
      showError(errorMessage);
    }
  };

  const isRemoved = (id: TId) => removed.has(id);

  return { isOpen, idToDelete, requestDelete, confirmDelete, cancel, isRemoved };
}
