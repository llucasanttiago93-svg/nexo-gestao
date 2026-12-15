import { useState } from "react";

import { useSuggestedPackageQuery } from "@/features/shipping/hooks/shipping.queries";
import { packageForBox } from "@/features/shipping/shipping.boxes.rules";

import type { PackageSize } from "@/features/shipping/shipping.types";

/**
 * Caixa do envio: começa na sugestão; a pessoa pode trocar por outra caixa cadastrada
 * ou ajustar o peso e as medidas à mão.
 */
export function usePackageChoice(orderId: string, onChange: () => void) {
  const suggested = useSuggestedPackageQuery(orderId, true);
  // undefined = ainda na sugestão; null = "outra medida".
  const [boxId, setBoxId] = useState<string | null | undefined>(undefined);
  const [edited, setEdited] = useState<Partial<PackageSize>>({});
  const data = suggested.data;

  const selectedId = boxId === undefined ? (data?.boxId ?? null) : boxId;
  const box = data?.boxes.find((item) => item.id === selectedId);
  const base = data && (box ? packageForBox(box, data.contentWeightKg) : data.size);
  const size: PackageSize | null = base ? { ...base, ...edited } : null;

  function chooseBox(id: string | null) {
    setBoxId(id);
    setEdited({});
    onChange();
  }

  function changeSize(field: keyof PackageSize, text: string) {
    const value = Number(text.replace(",", "."));
    setEdited((current) => ({ ...current, [field]: Number.isFinite(value) ? value : 0 }));
    onChange();
  }

  return {
    isLoading: suggested.isLoading,
    error: suggested.error,
    size,
    boxes: data?.boxes ?? [],
    boxId: selectedId,
    chooseBox,
    changeSize,
  };
}
