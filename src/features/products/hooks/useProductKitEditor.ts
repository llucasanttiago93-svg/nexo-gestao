import { useState } from "react";

import { useKitItemsQuery, useSaveKitMutation } from "@/features/products/hooks/product-kit.hooks";
import { useProductsQuery } from "@/features/products/hooks/products.queries";
import { addKitItem, countAvailableKits, type KitItem } from "@/features/products/products.kit.rules";
import { getErrorMessage } from "@/utils/errors";

import type { Product } from "@/features/products/products.types";

/** Itens do kit em edição, busca de produtos para adicionar e salvar. */
export function useProductKitEditor(kitId: string) {
  const query = useKitItemsQuery(kitId);
  const mutation = useSaveKitMutation(kitId);
  const [draft, setDraft] = useState<KitItem[] | null>(null);
  const [search, setSearch] = useState("");
  const results = useProductsQuery({ search, pageSize: 8, includeVariations: true });

  const items = draft ?? query.data ?? [];
  const candidates = search.trim().length < 2 ? [] : (results.data?.products ?? []).filter(
    (product) => product.id !== kitId && !product.hasVariations && !product.isKit,
  );

  function update(next: KitItem[]) {
    setDraft(next);
    mutation.reset();
  }

  return {
    query,
    items,
    available: countAvailableKits(items),
    search,
    setSearch,
    candidates,
    add: (product: Product) => { update(addKitItem(items, { componentId: product.id, name: product.name, stock: product.stock, quantity: 1 })); setSearch(""); },
    setQuantity: (id: string, quantity: number) => update(items.map((item) => (item.componentId === id ? { ...item, quantity } : item))),
    remove: (id: string) => update(items.filter((item) => item.componentId !== id)),
    isDirty: draft !== null,
    save: () => mutation.mutate(items, { onSuccess: () => setDraft(null) }),
    isSaving: mutation.isPending,
    error: mutation.isError ? getErrorMessage(mutation.error, "Não foi possível salvar o kit.") : null,
  };
}
