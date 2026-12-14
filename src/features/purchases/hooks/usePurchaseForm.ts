import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCreatePurchaseMutation } from "@/features/purchases/hooks/purchases.mutations";
import {
  addDraftItem,
  calculatePurchaseTotal,
  getPurchaseError,
  searchPurchaseProducts,
} from "@/features/purchases/purchases.rules";
import { getErrorMessage } from "@/utils/errors";

import type { PurchaseDraftItem, PurchaseProduct } from "@/features/purchases/purchases.types";

function today(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;

  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

/** Estado da tela "Nova compra": fornecedor, itens, pagamento e envio. */
export function usePurchaseForm(products: PurchaseProduct[], initialItems: PurchaseDraftItem[] = []) {
  const navigate = useNavigate();
  const mutation = useCreatePurchaseMutation();
  const [supplierId, setSupplierId] = useState("");
  const [term, setTerm] = useState("");
  const [items, setItems] = useState<PurchaseDraftItem[]>(initialItems);
  const [purchaseDate, setPurchaseDate] = useState(today);
  const [installments, setInstallments] = useState(1);
  const [firstDueDate, setFirstDueDate] = useState(today);
  const [notes, setNotes] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const results = searchPurchaseProducts(products, term);
  const total = calculatePurchaseTotal(items);

  function addProduct(product: PurchaseProduct) {
    setItems((current) => addDraftItem(current, product));
    setTerm("");
  }

  function updateItem(productId: string, changes: Partial<Pick<PurchaseDraftItem, "quantity" | "unitCost">>) {
    setItems((current) => current.map((item) => (item.productId === productId ? { ...item, ...changes } : item)));
  }

  function removeItem(productId: string) {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }

  function submit() {
    const input = { supplierId, purchaseDate, installments, firstDueDate, notes, items };
    const error = getPurchaseError(input);

    setValidationError(error);
    if (error) return;

    mutation.mutate(input, {
      onSuccess: (result) => navigate(`/purchases/${result.purchaseId}`),
    });
  }

  /** Preenche a compra inteira de uma vez (entrada pelo XML da nota). */
  function loadDraft(draft: { supplierId: string; items: PurchaseDraftItem[]; purchaseDate: string; installments: number; firstDueDate: string; notes: string }) {
    setSupplierId(draft.supplierId);
    setItems(draft.items);
    setPurchaseDate(draft.purchaseDate);
    setInstallments(draft.installments);
    setFirstDueDate(draft.firstDueDate);
    setNotes(draft.notes);
    setValidationError(null);
  }

  return {
    loadDraft,
    supplierId, setSupplierId,
    term, setTerm, results,
    items, addProduct, updateItem, removeItem,
    purchaseDate, setPurchaseDate,
    installments, setInstallments,
    firstDueDate, setFirstDueDate,
    notes, setNotes,
    total,
    submit,
    isSubmitting: mutation.isPending,
    errorMessage: validationError ?? (mutation.isError ? getErrorMessage(mutation.error, "Não foi possível registrar a compra.") : null),
  };
}

export type PurchaseForm = ReturnType<typeof usePurchaseForm>;
