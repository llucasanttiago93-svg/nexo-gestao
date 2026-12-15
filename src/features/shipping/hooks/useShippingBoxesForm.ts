import { useState } from "react";

import { useSaveShippingBoxesMutation } from "@/features/shipping/hooks/shipping.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { BoxDraft } from "@/features/shipping/shipping.inputs";
import type { ShippingBox } from "@/features/shipping/shipping.types";

type NumberField = "lengthCm" | "widthCm" | "heightCm" | "weightKg";

const EMPTY_BOX: BoxDraft = { id: null, name: "", lengthCm: 0, widthCm: 0, heightCm: 0, weightKg: 0 };

/** Lista de caixas editável: adicionar, mudar, remover e salvar tudo de uma vez. */
export function useShippingBoxesForm(saved: ShippingBox[]) {
  const mutation = useSaveShippingBoxesMutation();
  const [boxes, setBoxes] = useState<BoxDraft[]>(saved);

  function update(index: number, change: Partial<BoxDraft>) {
    setBoxes((current) => current.map((box, position) => (position === index ? { ...box, ...change } : box)));
    mutation.reset();
  }

  function changeNumber(index: number, field: NumberField, text: string) {
    const value = Number(text.replace(",", "."));
    update(index, { [field]: Number.isFinite(value) ? value : 0 });
  }

  return {
    boxes,
    changeName: (index: number, name: string) => update(index, { name }),
    changeNumber,
    addBox: () => { setBoxes((current) => [...current, EMPTY_BOX]); mutation.reset(); },
    removeBox: (index: number) => { setBoxes((current) => current.filter((_, position) => position !== index)); mutation.reset(); },
    // Depois de salvar, a tela passa a mostrar o que ficou no banco (caixas novas com id).
    submit: () => mutation.mutate(boxes, { onSuccess: setBoxes }),
    isSaving: mutation.isPending,
    saved: mutation.isSuccess,
    error: mutation.isError ? getErrorMessage(mutation.error, "Não foi possível salvar as caixas") : null,
  };
}
