import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { purchasesQueryKeys } from "@/features/purchases/hooks/purchases.keys";
import { getReorderTotal } from "@/features/purchases/purchases.reorder.rules";
import { getReorderSuggestions } from "@/features/purchases/services/purchases.reorder.service";

import type { PurchaseDraftItem } from "@/features/purchases/purchases.types";

/** Estado da tela "Sugestão de compra": período, cobertura, itens marcados e quantidades. */
export function useReorderSuggestions() {
  const navigate = useNavigate();
  const [periodDays, setPeriodDays] = useState(30);
  const [coverDays, setCoverDays] = useState(30);
  const [unchecked, setUnchecked] = useState<Set<string>>(new Set());
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const query = useQuery({
    queryKey: [...purchasesQueryKeys.all, "reorder", periodDays, coverDays],
    queryFn: () => getReorderSuggestions({ periodDays, coverDays }),
  });
  const suggestions = useMemo(() => query.data ?? [], [query.data]);

  const items: PurchaseDraftItem[] = suggestions
    .filter((suggestion) => !unchecked.has(suggestion.id))
    .map((suggestion) => ({
      productId: suggestion.id,
      name: suggestion.name,
      sku: suggestion.sku,
      quantity: quantities[suggestion.id] ?? suggestion.suggestedQuantity,
      unitCost: suggestion.costPrice,
    }))
    .filter((item) => item.quantity > 0);

  const toggle = (productId: string) => {
    const next = new Set(unchecked);
    if (next.has(productId)) next.delete(productId);
    else next.add(productId);
    setUnchecked(next);
  };

  return {
    periodDays, setPeriodDays,
    coverDays, setCoverDays,
    suggestions,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    unchecked, toggle,
    quantityOf: (productId: string, suggested: number) => quantities[productId] ?? suggested,
    setQuantity: (productId: string, value: number) => setQuantities({ ...quantities, [productId]: Math.max(0, value) }),
    selectedCount: items.length,
    total: getReorderTotal(items),
    createPurchase: () => navigate("/purchases/new", { state: { items } }),
  };
}

export type ReorderState = ReturnType<typeof useReorderSuggestions>;
