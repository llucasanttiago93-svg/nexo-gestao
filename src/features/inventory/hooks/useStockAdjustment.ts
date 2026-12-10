import { useState } from "react";

import { useAdjustStockMutation } from "@/features/inventory/hooks/inventory.hooks";
import { getAdjustmentError } from "@/features/inventory/inventory.rules";
import { getErrorMessage } from "@/utils/errors";

/** Formulário "Ajustar estoque": novo valor, motivo e envio. */
export function useStockAdjustment(productId: string, currentStock: number) {
  const mutation = useAdjustStockMutation();
  const [open, setOpen] = useState(false);
  const [newStock, setNewStock] = useState(String(currentStock));
  const [notes, setNotes] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const parsed = newStock.trim() === "" ? Number.NaN : Number(newStock);
  const difference = Number.isFinite(parsed) ? parsed - currentStock : 0;

  function start() {
    mutation.reset();
    setNewStock(String(currentStock));
    setNotes("");
    setValidationError(null);
    setOpen(true);
  }

  function submit() {
    const error = getAdjustmentError({ currentStock, newStock: parsed });

    setValidationError(error);
    if (error) return;

    mutation.mutate({ productId, currentStock, newStock: parsed, notes }, { onSuccess: () => setOpen(false) });
  }

  return {
    open,
    start,
    cancel: () => setOpen(false),
    newStock,
    setNewStock,
    notes,
    setNotes,
    difference,
    submit,
    isSubmitting: mutation.isPending,
    errorMessage: validationError ?? (mutation.isError ? getErrorMessage(mutation.error, "Não foi possível ajustar o estoque.") : null),
  };
}
