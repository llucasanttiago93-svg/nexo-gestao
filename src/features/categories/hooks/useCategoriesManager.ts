import { useState } from "react";

import { useDeleteCategoryMutation } from "@/features/categories/hooks/categories.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { CategoryOption } from "@/features/categories/categories.types";

type FormState = { editing: CategoryOption | null; parentId: string | null } | null;

/** Tela de categorias: qual janela está aberta (criar, editar, excluir) e a exclusão. */
export function useCategoriesManager() {
  const [form, setForm] = useState<FormState>(null);
  const [deleting, setDeleting] = useState<CategoryOption | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const remove = useDeleteCategoryMutation();

  const openDelete = (category: CategoryOption) => {
    setDeleteError(null);
    setDeleting(category);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    remove
      .mutateAsync(deleting.id)
      .then(() => setDeleting(null))
      .catch((error: unknown) => setDeleteError(getErrorMessage(error)));
  };

  return {
    form,
    openCreate: (parentId: string | null = null) => setForm({ editing: null, parentId }),
    openEdit: (category: CategoryOption) => setForm({ editing: category, parentId: null }),
    closeForm: () => setForm(null),
    deleting,
    deleteError,
    openDelete,
    closeDelete: () => setDeleting(null),
    confirmDelete,
    isDeleting: remove.isPending,
  };
}
