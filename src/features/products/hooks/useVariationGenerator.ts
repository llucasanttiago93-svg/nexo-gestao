import { useState } from "react";

import { useCreateVariationsMutation } from "@/features/products/hooks/product-variations.hooks";
import {
  buildVariationDrafts,
  MAX_ATTRIBUTES,
  type AttributeInput,
} from "@/features/products/products.variations";
import { getErrorMessage } from "@/utils/errors";

import type { Product } from "@/features/products/products.types";

const EMPTY_ROWS: AttributeInput[] = [
  { name: "Cor", values: "" },
  { name: "Tamanho", values: "" },
];

/** Atributos digitados, prévia das combinações novas e o envio. */
export function useVariationGenerator(parent: Product, existing: Product[]) {
  const mutation = useCreateVariationsMutation(parent.id);
  const [rows, setRows] = useState<AttributeInput[]>(EMPTY_ROWS);
  const [createdCount, setCreatedCount] = useState<number | null>(null);

  const drafts = buildVariationDrafts(parent, rows, existing);

  function updateRow(index: number, changes: Partial<AttributeInput>) {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...changes } : row)));
  }

  function addRow() {
    setRows((current) => (current.length < MAX_ATTRIBUTES ? [...current, { name: "", values: "" }] : current));
  }

  function removeRow(index: number) {
    setRows((current) => current.filter((_, i) => i !== index));
  }

  function submit() {
    setCreatedCount(null);
    mutation.mutate(rows, {
      onSuccess: (count) => {
        setCreatedCount(count);
        setRows((current) => current.map((row) => ({ ...row, values: "" })));
      },
    });
  }

  return {
    rows,
    drafts,
    canAddRow: rows.length < MAX_ATTRIBUTES,
    updateRow,
    addRow,
    removeRow,
    submit,
    createdCount,
    isSubmitting: mutation.isPending,
    errorMessage: mutation.isError ? getErrorMessage(mutation.error, "Não foi possível criar as variações.") : null,
  };
}
