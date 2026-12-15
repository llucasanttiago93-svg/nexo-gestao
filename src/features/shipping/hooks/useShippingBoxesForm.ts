import { useState } from "react";

import { hasBoxChanges } from "@/features/shipping/shipping.boxes.rules";
import { useSaveShippingBoxesMutation } from "@/features/shipping/hooks/shipping.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { BoxDraft } from "@/features/shipping/shipping.inputs";
import type { ShippingBox } from "@/features/shipping/shipping.types";

type NumberField = "lengthCm" | "widthCm" | "heightCm" | "weightKg";

const EMPTY_BOX: BoxDraft = { id: null, name: "", lengthCm: 0, widthCm: 0, heightCm: 0, weightKg: 0 };

/** Lista de caixas editável: adicionar, mudar, remover e salvar tudo de uma vez (só quando algo mudou). */
export function useShippingBoxesForm(saved: ShippingBox[]) {
  const mutation = useSaveShippingBoxesMutation();
  // `stored` é o que está no banco; `boxes` é o que está na tela.
  const [stored, setStored] = useState<BoxDraft[]>(saved);
  const [boxes, setBoxes] = useState<BoxDraft[]>(saved);
  const changed = hasBoxChanges(stored, boxes);

  function edit(next: (current: BoxDraft[]) => BoxDraft[]) {
    setBoxes(next);
    mutation.reset();
  }

  function changeNumber(index: number, field: NumberField, text: string) {
    const value = Number(text.replace(",", "."));
    edit((current) => current.map((box, position) => (position === index ? { ...box, [field]: Number.isFinite(value) ? value : 0 } : box)));
  }

  function submit() {
    if (!changed) return;
    mutation.mutate(boxes, {
      // Depois de salvar, a tela passa a mostrar o que ficou no banco (caixas novas com id).
      onSuccess: (fresh) => { setStored(fresh); setBoxes(fresh); },
    });
  }

  return {
    boxes,
    changed,
    changeName: (index: number, name: string) =>
      edit((current) => current.map((box, position) => (position === index ? { ...box, name } : box))),
    changeNumber,
    addBox: () => edit((current) => [...current, EMPTY_BOX]),
    removeBox: (index: number) => edit((current) => current.filter((_, position) => position !== index)),
    /** Desfaz o que não foi salvo. */
    discard: () => edit(() => stored),
    submit,
    isSaving: mutation.isPending,
    saved: mutation.isSuccess,
    error: mutation.isError ? getErrorMessage(mutation.error, "Não foi possível salvar as caixas") : null,
  };
}
