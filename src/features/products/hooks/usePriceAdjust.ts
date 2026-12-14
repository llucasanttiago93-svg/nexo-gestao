import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { productsQueryKeys } from "@/features/products/hooks/products.keys";
import { adjustPrice, getPriceAdjustError, type PriceRounding } from "@/features/products/products.rules";
import { adjustProductPrices } from "@/features/products/services/products-price.service";
import { parseBrazilianDecimal } from "@/utils/decimal";
import { getErrorMessage } from "@/utils/errors";

/** Janela "Reajustar preços": percentual, arredondamento, categoria e prévia. */
export function usePriceAdjust() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [percentText, setPercentText] = useState("");
  const [rounding, setRounding] = useState<PriceRounding>("cents");
  const [categoryId, setCategoryId] = useState("");
  const percent = parseBrazilianDecimal(percentText);

  const mutation = useMutation({
    mutationFn: adjustProductPrices,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: productsQueryKeys.all }),
  });

  return {
    open,
    show: () => { mutation.reset(); setOpen(true); },
    close: () => setOpen(false),
    percentText, setPercentText,
    rounding, setRounding,
    categoryId, setCategoryId,
    /** Exemplo para a pessoa conferir antes: R$ 49,90 vira quanto. */
    example: getPriceAdjustError(percent) ? null : adjustPrice(49.9, percent, rounding),
    submit: () => mutation.mutate({ percent, rounding, categoryId }),
    isSaving: mutation.isPending,
    updated: mutation.data ?? null,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível reajustar os preços.") : null,
  };
}
