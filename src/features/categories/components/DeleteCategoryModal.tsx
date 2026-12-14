import { Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";

import type { CategoryOption } from "@/features/categories/categories.types";

interface DeleteCategoryModalProps {
  category: CategoryOption | null;
  error: string | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

function describeEffect(category: CategoryOption): string {
  if (category.hasChildren) return "Esta categoria tem subcategorias dentro dela. Exclua as subcategorias ou mude o lugar delas (em Editar) antes.";
  if (category.productCount === 0) return "Nenhum produto está nesta categoria.";
  if (category.productCount === 1) return "O produto desta categoria continua cadastrado, só fica sem categoria.";
  return `Os ${category.productCount} produtos desta categoria continuam cadastrados, só ficam sem categoria.`;
}

/** Confirmação antes de excluir, dizendo o que acontece com os produtos. */
export function DeleteCategoryModal({ category, error, isDeleting, onConfirm, onClose }: DeleteCategoryModalProps) {
  return (
    <Modal open={Boolean(category)} onClose={onClose} title={`Excluir "${category?.name ?? ""}"?`} size="sm">
      {category && (
        <div className="space-y-4">
          <p className="text-sm leading-6 text-[var(--color-text-secondary)]">{describeEffect(category)}</p>
          {error && <InlineAlert message={error} />}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              {category.hasChildren ? "Entendi" : "Cancelar"}
            </Button>
            {!category.hasChildren && (
              <Button variant="danger" loading={isDeleting} onClick={onConfirm}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Excluir categoria
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
