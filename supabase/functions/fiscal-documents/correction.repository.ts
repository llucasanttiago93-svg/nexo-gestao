// Cartas de correção gravadas pela Edge Function (chave de serviço).

import type { SupabaseClient } from "@supabase/supabase-js";

import { FiscalError } from "./errors.ts";

export interface CorrectionValues {
  organizationId: string;
  documentId: string;
  userId: string | null;
  sequence: number;
  correction: string;
  protocol: string | null;
  statusCode: string | null;
}

function fail(context: string, error: unknown): never {
  console.error(context, error);
  throw new FiscalError("Não foi possível acessar as cartas de correção. O responsável pelo sistema foi avisado.", 500);
}

export async function findLastSequence(admin: SupabaseClient, documentId: string): Promise<number | null> {
  const { data, error } = await admin
    .from("fiscal_document_corrections")
    .select("sequence")
    .eq("document_id", documentId)
    .order("sequence", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) fail("Erro ao ler fiscal_document_corrections", error);
  return data ? Number(data.sequence) : null;
}

export async function insertCorrection(admin: SupabaseClient, values: CorrectionValues) {
  const { error } = await admin.from("fiscal_document_corrections").insert({
    organization_id: values.organizationId,
    document_id: values.documentId,
    user_id: values.userId,
    sequence: values.sequence,
    correction: values.correction,
    protocol: values.protocol,
    status_code: values.statusCode,
  });

  if (error) fail("Erro ao gravar fiscal_document_corrections", error);
}
