import { TAX_REGIMES } from "@/features/fiscal/fiscal.constants";
import { formatDocument } from "@/utils/documents";

import type { FiscalIssuer } from "@/features/fiscal/fiscal.draft.types";
import type { SetupStepId } from "@/features/fiscal/fiscal.setup.rules";
import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Título e frase curta de cada etapa da configuração. */
export const SETUP_STEP_TEXT: Record<SetupStepId, { title: string; description: string }> = {
  company: {
    title: "Dados da empresa",
    description: "CNPJ, endereço e telefone que saem impressos na nota. Digite o CEP que o endereço se completa sozinho.",
  },
  fiscal: {
    title: "Regime e inscrição estadual",
    description: "Como a empresa paga impostos e o número de cadastro no estado. Está na consulta do CNPJ ou com o contador.",
  },
  provider: {
    title: "Conectar a empresa de nota fiscal",
    description: "A Dotcompany é quem leva a nota até a SEFAZ (o órgão do governo que autoriza a nota). A chave fica guardada com segurança no servidor.",
  },
  certificate: {
    title: "Certificado digital A1",
    description: "É a assinatura digital da empresa na nota. Vai direto para a Dotcompany: o Nexo não guarda o arquivo nem a senha.",
  },
  test: {
    title: "Testar e começar a emitir de verdade",
    description: "Emita uma nota de teste por um pedido. Quando der certo, mude para notas de verdade.",
  },
};

/** Resumo de uma linha do que já foi preenchido em cada etapa (aparece com a etapa fechada). */
export function getSetupSummaries(settings: FiscalSettings, issuer: FiscalIssuer): Record<SetupStepId, string | undefined> {
  const regime = TAX_REGIMES.find((item) => item.value === settings.taxRegime)?.label;
  const city = issuer.address.city ? ` · ${issuer.address.city}/${issuer.address.state}` : "";
  const expires = settings.certificateExpiresAt ? new Date(settings.certificateExpiresAt).toLocaleDateString("pt-BR") : null;

  return {
    company: issuer.cnpj ? `CNPJ ${formatDocument(issuer.cnpj)}${city}` : undefined,
    fiscal: settings.id && settings.stateRegistration ? `${regime} · IE ${settings.stateRegistration}` : undefined,
    provider: settings.providerAccount ?? undefined,
    certificate: expires ? `${settings.certificateHolder ?? "Certificado"} · vence em ${expires}` : undefined,
    test: settings.environment === "production" ? "Emitindo notas de verdade" : "Em teste: as notas ainda não valem",
  };
}
