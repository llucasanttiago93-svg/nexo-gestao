import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getCorrectionProblem } from "@/features/fiscal/fiscal.correction.rules";
import { findFiscalCorrections } from "@/features/fiscal/repositories/fiscal-corrections.repository";
import { invokeFiscalFunction } from "@/features/fiscal/repositories/fiscal-function.repository";

import type { FiscalCorrection } from "@/features/fiscal/fiscal.types";

export async function getFiscalCorrections(documentId: string): Promise<FiscalCorrection[]> {
  return findFiscalCorrections(await getCurrentOrganizationId(), documentId);
}

/** Envia a carta de correção para a SEFAZ (pelo provedor). */
export async function sendCorrection(documentId: string, text: string): Promise<void> {
  const problem = getCorrectionProblem(text);
  if (problem) throw new Error(problem);
  await invokeFiscalFunction("correct", { documentId, text: text.trim() });
}
