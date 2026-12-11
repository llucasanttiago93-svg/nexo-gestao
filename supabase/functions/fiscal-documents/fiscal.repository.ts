// Leitura e gravação no banco com a chave de serviço (sempre filtrando pela empresa).

import type { SupabaseClient } from "@supabase/supabase-js";

import { decryptSecret, encryptSecret } from "./crypto.ts";
import { FiscalError } from "./errors.ts";

import type { ProviderName } from "./provider.types.ts";
import type { FiscalEnvironment, FiscalModel, InfNFe } from "./send.rules.ts";

export interface SettingsRow {
  provider: ProviderName;
  environment: FiscalEnvironment;
  nfe_series: number;
  nfce_series: number;
  nfe_next_number: number;
  nfce_next_number: number;
  provider_synced_at: string | null;
}

export interface DocumentRow {
  id: string;
  organization_id: string;
  model: FiscalModel;
  environment: FiscalEnvironment;
  series: number;
  number: number | null;
  status: string;
  payload: InfNFe;
  provider: ProviderName | null;
  provider_id: string | null;
  access_key: string | null;
  protocol: string | null;
  pdf_url: string | null;
  xml_url: string | null;
}

const DOCUMENT_COLUMNS =
  "id, organization_id, model, environment, series, number, status, payload, provider, provider_id, access_key, protocol, pdf_url, xml_url";

function fail(context: string, error: unknown): never {
  console.error(context, error);
  throw new FiscalError("Não foi possível acessar os dados da nota fiscal. O responsável pelo sistema foi avisado.", 500);
}

export async function findSettings(admin: SupabaseClient, organizationId: string): Promise<SettingsRow> {
  const { data, error } = await admin
    .from("fiscal_settings")
    .select("provider, environment, nfe_series, nfce_series, nfe_next_number, nfce_next_number, provider_synced_at")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (error) fail("Erro ao ler fiscal_settings", error);
  if (!data) throw new FiscalError("Preencha a configuração da nota fiscal antes de continuar.");
  return data as SettingsRow;
}

export async function updateSettings(admin: SupabaseClient, organizationId: string, values: Record<string, unknown>) {
  const { error } = await admin
    .from("fiscal_settings")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("organization_id", organizationId);

  if (error) fail("Erro ao atualizar fiscal_settings", error);
}

export async function saveSecret(admin: SupabaseClient, organizationId: string, provider: ProviderName, secret: unknown) {
  const { error } = await admin.from("fiscal_provider_credentials").upsert({
    organization_id: organizationId,
    provider,
    secret_encrypted: await encryptSecret(secret),
    updated_at: new Date().toISOString(),
  });

  if (error) fail("Erro ao gravar fiscal_provider_credentials", error);
}

export async function findSecret<T>(admin: SupabaseClient, organizationId: string, provider: ProviderName): Promise<T> {
  const { data, error } = await admin
    .from("fiscal_provider_credentials")
    .select("secret_encrypted")
    .eq("organization_id", organizationId)
    .eq("provider", provider)
    .maybeSingle();

  if (error) fail("Erro ao ler fiscal_provider_credentials", error);
  if (!data) throw new FiscalError("Conecte o provedor de nota fiscal em Nota fiscal > Configurar.");
  return decryptSecret<T>(data.secret_encrypted as string);
}

export async function findDocument(admin: SupabaseClient, organizationId: string, documentId: string): Promise<DocumentRow> {
  const { data, error } = await admin
    .from("fiscal_documents")
    .select(DOCUMENT_COLUMNS)
    .eq("organization_id", organizationId)
    .eq("id", documentId)
    .maybeSingle();

  if (error) fail("Erro ao ler fiscal_documents", error);
  if (!data) throw new FiscalError("Nota fiscal não encontrada.", 404);
  return data as DocumentRow;
}

export async function updateDocument(admin: SupabaseClient, documentId: string, values: Record<string, unknown>) {
  const write = (fields: Record<string, unknown>) =>
    admin.from("fiscal_documents").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", documentId);

  let { error } = await write(values);

  // Número que já existe em outra nota do Nexo (ex.: numeração feita por outra empresa de nota):
  // a resposta da SEFAZ é gravada mesmo assim, só sem o número, para nunca perder uma nota autorizada.
  if (error?.code === "23505" && ("number" in values || "series" in values)) {
    console.error("Número da nota repetido no Nexo; gravando sem o número", documentId, values.number);
    const { number: _number, series: _series, ...rest } = values;
    ({ error } = await write(rest));
  }

  if (error) fail("Erro ao atualizar fiscal_documents", error);
}

/** Marca como "enviando" só se ainda puder ser enviada (evita envio duplo). */
export async function claimForSending(admin: SupabaseClient, documentId: string): Promise<boolean> {
  const { data, error } = await admin
    .from("fiscal_documents")
    .update({ status: "processing", updated_at: new Date().toISOString() })
    .eq("id", documentId)
    .in("status", ["draft", "rejected", "error"])
    .select("id");

  if (error) fail("Erro ao marcar a nota como enviando", error);
  return (data ?? []).length > 0;
}

const COUNTER_COLUMN = {
  production: { nfe: "nfe_next_number", nfce: "nfce_next_number" },
  homologation: { nfe: "test_nfe_next_number", nfce: "test_nfce_next_number" },
} as const;

/**
 * O provedor que numera sozinho (Dotcompany) usou o número N: o contador do Nexo passa a N + 1.
 * Assim, se a empresa voltar para a outra empresa de nota, nenhum número se repete. Só avança.
 */
export async function advanceNextNumber(
  admin: SupabaseClient,
  organizationId: string,
  used: { model: FiscalModel; environment: FiscalEnvironment; number: number },
) {
  const column = COUNTER_COLUMN[used.environment][used.model];
  const { error } = await admin
    .from("fiscal_settings")
    .update({ [column]: used.number + 1 })
    .eq("organization_id", organizationId)
    .lte(column, used.number);

  if (error) console.error("Erro ao avançar a numeração", error);
}
