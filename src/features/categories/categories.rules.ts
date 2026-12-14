import type { CategoryInput } from "@/features/categories/categories.inputs";
import type { Category, CategoryOption } from "@/features/categories/categories.types";

export const CATEGORY_NAME_MAX = 80;
export const CATEGORY_SEPARATOR = " › ";

const byName = (a: Category, b: Category) => a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" });

/**
 * Árvore de categorias em lista, na ordem de exibição: cada principal seguida das suas subcategorias.
 * Categoria cujo pai sumiu aparece como principal (nunca fica escondida).
 */
export function buildCategoryOptions(categories: Category[]): CategoryOption[] {
  const ids = new Set(categories.map((category) => category.id));
  const parentOf = (category: Category) => (category.parentId && ids.has(category.parentId) ? category.parentId : null);
  const children = new Map<string | null, Category[]>();

  for (const category of categories) {
    const key = parentOf(category);
    children.set(key, [...(children.get(key) ?? []), category]);
  }

  const result: CategoryOption[] = [];
  const visit = (parentId: string | null, path: string[], depth: number) => {
    for (const category of [...(children.get(parentId) ?? [])].sort(byName)) {
      const label = [...path, category.name].join(CATEGORY_SEPARATOR);
      const kids = children.get(category.id) ?? [];
      result.push({ id: category.id, label, name: category.name, parentId: parentOf(category), depth, productCount: category.productCount, hasChildren: kids.length > 0 });
      if (depth < 5) visit(category.id, [...path, category.name], depth + 1);
    }
  };
  visit(null, [], 0);
  return result;
}

/** Ids da categoria e de todas as que estão dentro dela (para não virar "pai de si mesma"). */
export function getDescendantIds(categories: Category[], id: string): Set<string> {
  const found = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const category of categories) {
      if (category.parentId && found.has(category.parentId) && !found.has(category.id)) {
        found.add(category.id);
        grew = true;
      }
    }
  }
  return found;
}

/** Confere o nome e o pai antes de gravar. Devolve a mensagem do problema ou null. */
export function validateCategory(input: CategoryInput, existing: Category[], editingId?: string): string | null {
  const name = input.name.trim();
  if (!name) return "Digite o nome da categoria.";
  if (name.length > CATEGORY_NAME_MAX) return `Use um nome menor (até ${CATEGORY_NAME_MAX} letras).`;

  if (editingId && input.parentId && getDescendantIds(existing, editingId).has(input.parentId)) {
    return "Uma categoria não pode ficar dentro dela mesma ou de uma subcategoria dela.";
  }

  const parentId = input.parentId || null;
  const duplicate = existing.some(
    (category) =>
      category.id !== editingId &&
      (category.parentId ?? null) === parentId &&
      category.name.trim().localeCompare(name, "pt-BR", { sensitivity: "base" }) === 0,
  );
  return duplicate ? `Já existe a categoria "${name}" neste lugar.` : null;
}

/** Pode excluir? Só se não tiver subcategorias (os produtos ficam sem categoria). */
export function getDeleteBlocker(categories: Category[], id: string): string | null {
  const children = categories.filter((category) => category.parentId === id).length;
  if (children === 0) return null;
  return children === 1
    ? "Esta categoria tem 1 subcategoria. Exclua ou mova a subcategoria antes."
    : `Esta categoria tem ${children} subcategorias. Exclua ou mova as subcategorias antes.`;
}
