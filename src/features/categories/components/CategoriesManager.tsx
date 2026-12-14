import { FolderPlus, Plus } from "lucide-react";

import Button from "@/components/ui/Button";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { CategoryFormModal } from "@/features/categories/components/CategoryFormModal";
import { CategoryTree } from "@/features/categories/components/CategoryTree";
import { DeleteCategoryModal } from "@/features/categories/components/DeleteCategoryModal";
import { useProductCategoryOptions } from "@/features/categories/hooks/categories.queries";
import { useCategoriesManager } from "@/features/categories/hooks/useCategoriesManager";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";

function EmptyCategories({ canEdit, onCreate }: { canEdit: boolean; onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
        <FolderPlus className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-[var(--color-text-primary)]">Nenhuma categoria ainda</p>
      <p className="max-w-md text-sm text-[var(--color-text-secondary)]">
        Cadastre a primeira categoria (ex.: Cabelo, Acessórios). Depois é só escolher no cadastro de cada produto.
      </p>
      {canEdit && (
        <Button onClick={onCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Cadastrar categoria
        </Button>
      )}
    </div>
  );
}

/** Lista de categorias de produto com criar, renomear, mover e excluir. */
export function CategoriesManager() {
  const { options, isLoading, isError, error, refetch } = useProductCategoryOptions();
  const manager = useCategoriesManager();
  const { can } = usePermissions();
  const canEdit = can("products.edit");

  if (isLoading) return <div className="h-64 animate-pulse rounded-xl bg-white" />;
  if (isError) return <ErrorPanel title="Não foi possível carregar as categorias" error={error} onRetry={() => void refetch()} />;

  return (
    <>
      {canEdit && options.length > 0 && (
        <div className="flex justify-end">
          <Button onClick={() => manager.openCreate()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nova categoria
          </Button>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        {options.length === 0 ? (
          <EmptyCategories canEdit={canEdit} onCreate={() => manager.openCreate()} />
        ) : (
          <CategoryTree
            options={options}
            canEdit={canEdit}
            onAddChild={manager.openCreate}
            onEdit={manager.openEdit}
            onDelete={manager.openDelete}
          />
        )}
      </section>

      <CategoryFormModal
        open={Boolean(manager.form)}
        onClose={manager.closeForm}
        editing={manager.form?.editing ?? null}
        defaultParentId={manager.form?.parentId ?? null}
      />
      <DeleteCategoryModal
        category={manager.deleting}
        error={manager.deleteError}
        isDeleting={manager.isDeleting}
        onConfirm={manager.confirmDelete}
        onClose={manager.closeDelete}
      />
    </>
  );
}
