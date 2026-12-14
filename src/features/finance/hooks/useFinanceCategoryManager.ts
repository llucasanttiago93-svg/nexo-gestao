import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import {
  archiveFinanceCategory,
  createFinanceCategory,
  renameFinanceCategory,
} from "@/features/finance/services/finance.categories.service";
import { getErrorMessage } from "@/utils/errors";

import type { FinanceCategory, FinanceCategoryType } from "@/features/finance/finance.types";

/** Criar, renomear e remover categorias de entradas e saídas. */
export function useFinanceCategoryManager() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [type, setType] = useState<FinanceCategoryType>("expense");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const onSuccess = () => void queryClient.invalidateQueries({ queryKey: financeQueryKeys.categories() });

  const create = useMutation({ mutationFn: createFinanceCategory, onSuccess: () => { onSuccess(); setName(""); } });
  const rename = useMutation({
    mutationFn: (input: { category: FinanceCategory; name: string }) => renameFinanceCategory(input.category, input.name),
    onSuccess: () => { onSuccess(); setEditing(null); },
  });
  const archive = useMutation({ mutationFn: archiveFinanceCategory, onSuccess });
  const failed = create.error ?? rename.error ?? archive.error;

  return {
    name, setName, type, setType,
    add: () => create.mutate({ name, type }),
    isAdding: create.isPending,
    editing,
    startEdit: (category: FinanceCategory) => { rename.reset(); setEditing({ id: category.id, name: category.name }); },
    setEditingName: (value: string) => setEditing((current) => current && { ...current, name: value }),
    cancelEdit: () => setEditing(null),
    saveEdit: (category: FinanceCategory) => editing && rename.mutate({ category, name: editing.name }),
    remove: (category: FinanceCategory) => {
      const ok = window.confirm(`Remover a categoria "${category.name}"? Os lançamentos antigos continuam com ela nos relatórios.`);
      if (ok) archive.mutate(category.id);
    },
    error: failed ? getErrorMessage(failed, "Não foi possível salvar a categoria.") : null,
  };
}
