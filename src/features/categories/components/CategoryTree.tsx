import { CornerDownRight, FolderPlus, Pencil, Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";

import type { CategoryOption } from "@/features/categories/categories.types";

interface CategoryTreeProps {
  options: CategoryOption[];
  canEdit: boolean;
  onAddChild: (parentId: string) => void;
  onEdit: (category: CategoryOption) => void;
  onDelete: (category: CategoryOption) => void;
}

const productCountText = (count: number) => (count === 0 ? "Nenhum produto" : count === 1 ? "1 produto" : `${count} produtos`);

/** Lista das categorias com as subcategorias recuadas embaixo da principal. */
export function CategoryTree({ options, canEdit, onAddChild, onEdit, onDelete }: CategoryTreeProps) {
  return (
    <ul className="divide-y divide-[var(--color-border)]">
      {options.map((option) => (
        <li key={option.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-center gap-2" style={{ paddingLeft: `${option.depth * 1.5}rem` }}>
            {option.depth > 0 && <CornerDownRight className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />}
            <div className="min-w-0">
              <p className={`truncate text-sm ${option.depth === 0 ? "font-semibold" : "font-medium"} text-[var(--color-text-primary)]`}>
                {option.name}
              </p>
              <p className="text-xs text-[var(--color-text-secondary)]">{productCountText(option.productCount)}</p>
            </div>
          </div>

          {canEdit && (
            <div className="flex flex-wrap gap-1 sm:justify-end">
              <Button variant="ghost" size="sm" onClick={() => onAddChild(option.id)}>
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
                Subcategoria
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onEdit(option)}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Editar
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(option)}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Excluir
              </Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
