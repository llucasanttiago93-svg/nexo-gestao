import { Save } from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { getDescendantIds } from "@/features/categories/categories.rules";
import { useProductCategoryOptions } from "@/features/categories/hooks/categories.queries";
import { useCategoryForm } from "@/features/categories/hooks/useCategoryForm";

import type { Category, CategoryOption } from "@/features/categories/categories.types";

interface CategoryFormFieldsProps {
  editing: CategoryOption | null;
  defaultParentId: string | null;
  onClose: () => void;
  onSaved: (created: Category | null) => void;
}

/** Campos da janela. Só existe com a janela aberta, então sempre começa com os dados certos. */
function CategoryFormFields({ editing, defaultParentId, onClose, onSaved }: CategoryFormFieldsProps) {
  const { options, categories } = useProductCategoryOptions();
  const form = useCategoryForm({ editing, defaultParentId, onSaved });
  // Não deixa escolher a própria categoria (nem as de dentro dela) como lugar.
  const blocked = editing ? getDescendantIds(categories, editing.id) : new Set<string>();

  return (
    <div className="space-y-4">
      <Input
        id="category-name"
        label="Nome da categoria"
        placeholder="Ex.: Shampoos"
        autoFocus
        maxLength={80}
        value={form.name}
        onChange={(event) => form.setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            form.submit();
          }
        }}
      />

      <div>
        <label htmlFor="category-parent" className="mb-1.5 block text-sm font-medium text-gray-700">
          Fica dentro de (opcional)
        </label>
        <select
          id="category-parent"
          value={form.parentId}
          onChange={(event) => form.setParentId(event.target.value)}
          className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-100"
        >
          <option value="">Nenhuma (categoria principal)</option>
          {options
            .filter((option) => !blocked.has(option.id))
            .map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
        </select>
        <p className="mt-1.5 text-xs text-gray-500">Para criar uma subcategoria. Ex.: &quot;Shampoos&quot; dentro de &quot;Cabelo&quot;.</p>
      </div>

      {form.error && <InlineAlert message={form.error} />}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button loading={form.isSaving} onClick={form.submit}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {editing ? "Salvar categoria" : "Criar categoria"}
        </Button>
      </div>
    </div>
  );
}

interface CategoryFormModalProps {
  open: boolean;
  onClose: () => void;
  editing?: CategoryOption | null;
  defaultParentId?: string | null;
  /** Depois de salvar; ao criar, recebe a categoria nova. */
  onSaved?: (created: Category | null) => void;
}

/**
 * Criar ou renomear categoria. Não usa <form> porque também abre dentro do cadastro de produto
 * (um formulário dentro de outro faria o Enter salvar o produto).
 */
export function CategoryFormModal({ open, onClose, editing = null, defaultParentId = null, onSaved }: CategoryFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Editar categoria" : "Nova categoria"}
      description="Categorias agrupam os produtos para achar mais rápido e ver nos relatórios o que vende mais."
    >
      <CategoryFormFields
        editing={editing}
        defaultParentId={defaultParentId}
        onClose={onClose}
        onSaved={(created) => {
          onSaved?.(created);
          onClose();
        }}
      />
    </Modal>
  );
}
