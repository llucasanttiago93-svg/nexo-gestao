import { callCreatePosSale } from "@/features/pos/repositories/pos.repository";
import { getCheckoutError } from "@/features/pos/pos.rules";

import type { PosSaleInput, PosSaleResult } from "@/features/pos/pos.types";

export interface FinishPosSaleInput extends PosSaleInput {
  subtotal: number;
  total: number;
  received?: number;
}

/** Confere a venda e manda para o banco. Preços e estoque são conferidos lá de novo. */
export async function finishPosSale(input: FinishPosSaleInput): Promise<PosSaleResult> {
  const problem = getCheckoutError({
    itemsCount: input.items.length,
    subtotal: input.subtotal,
    discount: input.discount,
    total: input.total,
    received: input.paymentMethod === "cash" ? input.received : undefined,
  });

  if (problem) {
    throw new Error(problem);
  }

  return callCreatePosSale({
    items: input.items,
    paymentMethod: input.paymentMethod,
    customerId: input.customerId,
    discount: input.discount,
  });
}
