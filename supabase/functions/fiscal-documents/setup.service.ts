// Ligação da empresa com o provedor: login, dados do emitente, certificado e CSC da NFC-e.

import { FiscalError } from "./errors.ts";
import { findSettings, saveSecret, updateSettings } from "./fiscal.repository.ts";
import { createProvider, loadProvider } from "./providers.ts";

import type { Clients } from "./documents.service.ts";
import type { ProviderName } from "./provider.types.ts";

type Json = Record<string, unknown>;

const PROVIDERS = new Set<ProviderName>(["dadosjah", "dotcompany"]);
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Texto que aparece na tela; diz se a chave é de teste (o Nexo usa isso para avisar antes de emitir de verdade). */
function maskKey(key: string): string {
  const kind = key.startsWith("dc_test_") ? "de teste" : key.startsWith("dc_live_") ? "de produção" : "";
  return ["Chave", kind, `terminada em ${key.slice(-4)}`].filter(Boolean).join(" ");
}

function readSecret(provider: ProviderName, body: Json): { secret: unknown; account: string } {
  if (provider === "dotcompany") {
    const apiKey = text(body.apiKey);
    if (!apiKey.startsWith("dc_")) throw new FiscalError("Cole a chave da API da Dotcompany (começa com dc_).");
    return { secret: { apiKey }, account: maskKey(apiKey) };
  }

  const email = text(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (!email.includes("@") || !password) throw new FiscalError("Informe o e-mail e a senha da conta na Dados Jah.");
  return { secret: { email, password }, account: email };
}

/** Testa o login e guarda (cifrado). Também passa a usar esse provedor nas próximas notas. */
export async function connectProvider(clients: Clients, body: Json) {
  const provider = text(body.provider) as ProviderName;
  if (!PROVIDERS.has(provider)) throw new FiscalError("Escolha o provedor de nota fiscal.");

  await findSettings(clients.admin, clients.organizationId);
  const { secret, account } = readSecret(provider, body);
  await createProvider(provider, secret).verify();
  await saveSecret(clients.admin, clients.organizationId, provider, secret);
  await updateSettings(clients.admin, clients.organizationId, { provider, provider_account: account, provider_synced_at: null });

  return { provider, account };
}

/** Envia os dados da empresa (emitente) para o provedor. */
export async function syncIssuer(clients: Clients, body: Json) {
  const emit = body.emit as Json | undefined;
  if (!emit || !emit.CNPJ || !emit.enderEmit) throw new FiscalError("Complete os dados da empresa antes de continuar.");

  const settings = await findSettings(clients.admin, clients.organizationId);
  const provider = await loadProvider(clients.admin, clients.organizationId, settings.provider);
  await provider.configureIssuer(emit, {
    environment: settings.environment,
    nfeSeries: settings.nfe_series,
    nfceSeries: settings.nfce_series,
    nextNumbers: { nfe: settings.nfe_next_number, nfce: settings.nfce_next_number },
  });

  const syncedAt = new Date().toISOString();
  await updateSettings(clients.admin, clients.organizationId, { provider_synced_at: syncedAt });
  return { syncedAt };
}

const MAX_CERTIFICATE_BASE64 = 200_000;

/** Envia o certificado digital A1 direto para o provedor (o Nexo não guarda o arquivo nem a senha). */
export async function uploadCertificate(clients: Clients, body: Json) {
  const file = text(body.file);
  const password = typeof body.password === "string" ? body.password : "";
  const extension = text(body.extension).toLowerCase() === "p12" ? "p12" : "pfx";

  if (!file || file.length > MAX_CERTIFICATE_BASE64) throw new FiscalError("Escolha o arquivo do certificado (.pfx ou .p12).");
  if (!password) throw new FiscalError("Informe a senha do certificado.");

  const settings = await findSettings(clients.admin, clients.organizationId);
  const provider = await loadProvider(clients.admin, clients.organizationId, settings.provider);
  const info = await provider.uploadCertificate(file, password, extension).catch((error) => {
    if (error instanceof Error && error.name === "ProviderValidationError") {
      throw new FiscalError("O certificado não foi aceito. Confira se o arquivo é o certificado A1 e se a senha está certa.");
    }
    throw error;
  });

  await updateSettings(clients.admin, clients.organizationId, {
    certificate_expires_at: info.expiresAt,
    certificate_holder: info.holder,
    // Na Dotcompany o emissor nasce do certificado: os dados da empresa vão de novo na próxima nota.
    ...(settings.provider === "dotcompany" ? { provider_synced_at: null } : {}),
  });
  return info;
}

/** CSC (código de segurança) da NFC-e: o código secreto vai só para o provedor. */
export async function saveNfceCsc(clients: Clients, body: Json) {
  const id = text(body.id);
  const token = text(body.token);
  if (!/^\d{1,6}$/.test(id) || token.length < 16) throw new FiscalError("Confira o ID e o código CSC fornecidos pela SEFAZ.");

  const settings = await findSettings(clients.admin, clients.organizationId);
  const provider = await loadProvider(clients.admin, clients.organizationId, settings.provider);
  await provider.setNfceCsc(id, token);
  await updateSettings(clients.admin, clients.organizationId, { nfce_csc_id: id });

  return { id };
}
