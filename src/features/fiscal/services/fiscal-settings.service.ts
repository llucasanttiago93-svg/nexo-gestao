import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { buildIssuerEmit } from "@/features/fiscal/fiscal.payload.rules";
import { getIssuerProblems } from "@/features/fiscal/fiscal.validation.rules";
import { invokeFiscalFunction } from "@/features/fiscal/repositories/fiscal-function.repository";
import { upsertFiscalSettings } from "@/features/fiscal/repositories/fiscal-settings.repository";
import { getFiscalSettings, getIssuer } from "@/features/fiscal/services/fiscal-issuer.service";
import { getEnvironmentKeyProblem, needsProviderResync } from "@/features/fiscal/fiscal.issuer.rules";
import { getSetupProgress, type SetupProgress } from "@/features/fiscal/fiscal.setup.rules";
import { fileToBase64, getFileExtension } from "@/utils/files";

import type { CertificateInput, ConnectProviderInput, FiscalSettingsInput, NfceCscInput } from "@/features/fiscal/fiscal.inputs";
import type { FiscalIssuer } from "@/features/fiscal/fiscal.draft.types";
import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

export interface SetupStatus {
  issuer: FiscalIssuer;
  progress: SetupProgress;
}


export async function saveFiscalSettings(input: FiscalSettingsInput): Promise<FiscalSettings> {
  const previous = await getFiscalSettings();
  const keyProblem = getEnvironmentKeyProblem(previous, input.environment);
  if (keyProblem) throw new Error(keyProblem);
  return upsertFiscalSettings(await getCurrentOrganizationId(), input, needsProviderResync(previous, input));
}

/** Testa o login no provedor e guarda no servidor (cifrado). */
export async function connectProvider(input: ConnectProviderInput): Promise<void> {
  await invokeFiscalFunction("connect", { ...input });
}

/** Envia os dados da empresa ao provedor. Para se faltar algo no cadastro. */
export async function syncIssuerWithProvider(): Promise<void> {
  const { issuer } = await getIssuer();
  const problems = getIssuerProblems(issuer);
  if (problems.length) throw new Error(problems[0]);

  await invokeFiscalFunction("sync-issuer", { emit: buildIssuerEmit(issuer) });
}

const MAX_CERTIFICATE_BYTES = 100 * 1024;

export async function uploadCertificate(input: CertificateInput): Promise<void> {
  const extension = getFileExtension(input.file.name);
  if (extension !== "pfx" && extension !== "p12") throw new Error("Escolha o arquivo do certificado A1 (.pfx ou .p12).");
  if (input.file.size > MAX_CERTIFICATE_BYTES) throw new Error("Esse arquivo é grande demais para ser um certificado A1.");
  if (!input.password) throw new Error("Informe a senha do certificado.");

  await invokeFiscalFunction("certificate", { file: await fileToBase64(input.file), password: input.password, extension });
}

export async function saveNfceCsc(input: NfceCscInput): Promise<void> {
  await invokeFiscalFunction("nfce-csc", { id: input.id.trim(), token: input.token.trim() });
}

/** Em que etapa da configuração a empresa está e o que falta em cada uma. */
export async function getSetupProgressStatus(): Promise<SetupStatus> {
  const { settings, issuer } = await getIssuer();
  return { issuer, progress: getSetupProgress(settings, issuer) };
}
