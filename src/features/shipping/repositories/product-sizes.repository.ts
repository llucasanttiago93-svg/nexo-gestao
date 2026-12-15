import { throwIfError } from "@/lib/database-error";
import { fetchByIds } from "@/lib/fetch-all";
import { supabase } from "@/lib/supabase";

import type { ProductSize } from "@/features/shipping/shipping.quote.rules";

interface ProductSizeRow {
  id: string;
  weight_kg: number | string | null;
  width_cm: number | string | null;
  height_cm: number | string | null;
  length_cm: number | string | null;
}

/** Peso e medidas dos produtos, por id (para montar o pacote antes de existir o pedido). */
export async function findProductSizes(productIds: string[]): Promise<Map<string, ProductSize>> {
  const { data, error } = await fetchByIds([...new Set(productIds)], (chunk, from, to) =>
    supabase.from("products").select("id, weight_kg, width_cm, height_cm, length_cm").in("id", chunk).order("id").range(from, to),
  );
  throwIfError(error, "Não foi possível ler o peso e as medidas dos produtos");

  return new Map(
    (data as ProductSizeRow[]).map((row) => [
      row.id,
      { weightKg: Number(row.weight_kg ?? 0), widthCm: Number(row.width_cm ?? 0), heightCm: Number(row.height_cm ?? 0), lengthCm: Number(row.length_cm ?? 0) },
    ]),
  );
}
