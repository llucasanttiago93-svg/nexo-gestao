import { useWatch, type Control } from "react-hook-form";

import { calculateMargin } from "@/features/products/products.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { ProductFormData } from "@/features/products/products.schema";

/** Lucro por unidade e margem, calculados na hora com o preço e o custo digitados. */
export function MarginHint({ control }: { control: Control<ProductFormData> }) {
  const { formatCurrency } = useSettings();
  const [price, cost] = useWatch({ control, name: ["price", "costPrice"] });
  const margin = calculateMargin(Number(price), Number(cost));

  if (!margin) {
    return <p className="text-sm text-slate-500 md:col-span-2">Informe o preço de custo para ver quanto você lucra em cada venda.</p>;
  }
  if (margin.profit < 0) {
    return (
      <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 md:col-span-2">
        Atenção: o preço de venda está abaixo do custo. Você perde {formatCurrency(-margin.profit)} a cada unidade vendida.
      </p>
    );
  }
  return (
    <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800 md:col-span-2">
      Lucro de <strong>{formatCurrency(margin.profit)}</strong> por unidade (margem de {margin.marginPercent.toLocaleString("pt-BR")}% do preço).
    </p>
  );
}
