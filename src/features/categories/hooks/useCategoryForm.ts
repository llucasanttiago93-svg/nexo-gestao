import { useState } from "react";

import { useCreateCategoryMutation, useUpdateCategoryMutation } from "@/features/categories/hooks/categories.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { Category, CategoryOption } from "@/features/categories/categories.types";

interface UseCategoryFormParams {
  /** Categoria em edição; sem ela, cria uma nova. */
  editing: CategoryOption | null;
  /** Ao criar: já começa dentro desta categoria (ex.: "+ Subcategoria"). */
  defaultParentId?: string | null;
  /** Depois de salvar; ao criar, recebe a categoria nova. */
  onSaved: (created: Category | null) => void;
}

/**
 * Campos da janela de criar ou renomear categoria e a gravação.
 * Usado num componente que só existe com a janela aberta: cada abertura começa do zero.
 */
export function useCategoryForm({ editing, defaultParentId = null, onSaved }: UseCategoryFormParams) {
  const [name, setName] = useState(editing?.name ?? "");
  const [parentId, setParentId] = useState(editing ? (editing.parentId ?? "") : (defaultParentId ?? ""));
  const [error, setError] = useState<string | null>(null);
  const create = useCreateCategoryMutation();
  const update = useUpdateCategoryMutation();

  const submit = async () => {
    setError(null);
    const input = { name, parentId: parentId || null };
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, input });
        onSaved(null);
      } else {
        onSaved(await create.mutateAsync(input));
      }
    } catch (caught) {
      setError(getErrorMessage(caught));
    }
  };

  return {
    name,
    setName,
    parentId,
    setParentId,
    error,
    submit: () => void submit(),
    isSaving: create.isPending || update.isPending,
  };
}
