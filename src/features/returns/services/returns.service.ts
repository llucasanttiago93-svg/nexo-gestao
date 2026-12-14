import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { callRegisterReturn, findOrderReturns } from "@/features/returns/repositories/returns.repository";

import type { OrderReturn, RegisterReturnInput } from "@/features/returns/returns.types";

export async function getOrderReturns(orderId: string): Promise<OrderReturn[]> {
  return findOrderReturns(await getCurrentOrganizationId(), orderId);
}

/** Registra a devolução; o banco confere quantidades, devolve o estoque e o dinheiro. */
export async function registerOrderReturn(input: RegisterReturnInput): Promise<number> {
  const items = input.items.filter((item) => item.quantity > 0);
  if (items.length === 0) throw new Error("Informe quantas unidades de pelo menos um item voltaram.");
  return callRegisterReturn({ ...input, items, reason: input.reason?.trim() || null });
}
