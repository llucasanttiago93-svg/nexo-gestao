import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { FiscalCorrection } from "@/features/fiscal/fiscal.types";

interface FiscalCorrectionRow {
  id: string;
  sequence: number;
  correction: string;
  protocol: string | null;
  created_at: string;
}

function mapCorrection(row: FiscalCorrectionRow): FiscalCorrection {
  return { id: row.id, sequence: row.sequence, correction: row.correction, protocol: row.protocol, createdAt: row.created_at };
}

/** Cartas de correção da nota, da mais nova para a mais antiga. */
export async function findFiscalCorrections(organizationId: string, documentId: string): Promise<FiscalCorrection[]> {
  const { data, error } = await supabase
    .from("fiscal_document_corrections")
    .select("id, sequence, correction, protocol, created_at")
    .eq("organization_id", organizationId)
    .eq("document_id", documentId)
    .order("sequence", { ascending: false });

  throwIfError(error, "Não foi possível carregar as cartas de correção");
  return ((data ?? []) as FiscalCorrectionRow[]).map(mapCorrection);
}
