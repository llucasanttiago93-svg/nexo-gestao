import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getFeeProblem } from "@/features/payment-fees/payment-fees.rules";
import { findPaymentFees, savePaymentFees } from "@/features/payment-fees/repositories/payment-fees.repository";

import type { PaymentFee } from "@/features/payment-fees/payment-fees.types";

export async function getPaymentFees(): Promise<PaymentFee[]> {
  return findPaymentFees(await getCurrentOrganizationId());
}

export async function updatePaymentFees(fees: PaymentFee[]): Promise<void> {
  const problem = fees.map(getFeeProblem).find(Boolean);
  if (problem) throw new Error(problem);
  await savePaymentFees(await getCurrentOrganizationId(), fees);
}
