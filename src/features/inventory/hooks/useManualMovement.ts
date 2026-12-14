import { useState } from "react";

import { useDebounce } from "@/hooks/useDebounce";
import { useProductsQuery } from "@/features/products/hooks/products.queries";
import { useManualMovementMutation } from "@/features/inventory/hooks/inventory.hooks";
import { getManualMovementDelta, getManualMovementError } from "@/features/inventory/inventory.rules";
import { getErrorMessage } from "@/utils/errors";

import type { ManualMovementKind } from "@/features/inventory/inventory.types";

export interface PickedProduct {
  id: string;
  name: string;
  sku: string;
  stock: number;
}

/** Produtos que dá para lançar (sem o principal de quem tem variações). */
function useProductSearch(term: string, active: boolean) {
  const debounced = useDebounce(term.trim(), 300);
  const results = useProductsQuery({ search: debounced, includeVariations: true, status: "active", pageSize: 8 });
  const options = debounced && active ? (results.data?.products ?? []).filter((item) => !item.hasVariations) : [];

  return { options, isSearching: results.isFetching };
}

interface Entry {
  term: string;
  product: PickedProduct | null;
  kind: ManualMovementKind;
  quantity: string;
  notes: string;
}

const EMPTY: Entry = { term: "", product: null, kind: "manual_in", quantity: "", notes: "" };

/** Lançar entrada avulsa, perda ou uso interno: escolhe o produto, o tipo e a quantidade. */
export function useManualMovement() {
  const mutation = useManualMovementMutation();
  const [open, setOpen] = useState(false);
  const [entry, setEntry] = useState<Entry>(EMPTY);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const search = useProductSearch(entry.term, entry.product === null);
  const { product, kind } = entry;

  const parsed = entry.quantity.trim() === "" ? Number.NaN : Number(entry.quantity);
  const stockAfter = product && Number.isFinite(parsed) ? product.stock + getManualMovementDelta(kind, parsed) : null;
  const patch = (changes: Partial<Entry>) => setEntry((current) => ({ ...current, ...changes }));

  function start() {
    mutation.reset();
    setEntry(EMPTY);
    setValidationError(null);
    setDone(null);
    setOpen(true);
  }

  function submit() {
    const input = { productId: product?.id ?? "", currentStock: product?.stock ?? 0, kind, quantity: parsed, notes: entry.notes };
    const error = getManualMovementError(input);
    setValidationError(error);
    if (error || !product) return;

    mutation.mutate(input, {
      onSuccess: (newStock) => {
        setDone(`${product.name}: estoque agora é ${newStock}.`);
        setEntry({ ...EMPTY, kind });
      },
    });
  }

  return {
    open,
    start,
    close: () => setOpen(false),
    ...entry,
    setTerm: (term: string) => patch({ term }),
    setKind: (value: ManualMovementKind) => patch({ kind: value }),
    setQuantity: (quantity: string) => patch({ quantity }),
    setNotes: (notes: string) => patch({ notes }),
    pick: (picked: PickedProduct) => { patch({ product: picked }); setDone(null); },
    unpick: () => patch({ product: null }),
    options: search.options,
    isSearching: search.isSearching,
    stockAfter,
    done,
    submit,
    isSaving: mutation.isPending,
    errorMessage: validationError ?? (mutation.isError ? getErrorMessage(mutation.error, "Não foi possível lançar o movimento.") : null),
  };
}

export type ManualMovement = ReturnType<typeof useManualMovement>;
