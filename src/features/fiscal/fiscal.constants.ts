import type {
  FiscalDocumentStatus,
  FiscalProviderName,
  IeStatus,
  SalePresence,
  TaxRegime,
} from "@/features/fiscal/fiscal.types";

export const TAX_REGIMES: { value: TaxRegime; label: string; hint: string; crt: number }[] = [
  { value: "mei", label: "MEI", hint: "Microempreendedor individual.", crt: 4 },
  { value: "simples", label: "Simples Nacional", hint: "A maioria das pequenas empresas.", crt: 1 },
  {
    value: "simples_excess",
    label: "Simples Nacional com excesso de sublimite",
    hint: "Passou do limite estadual do Simples: o ICMS é pago à parte. Só escolha se o contador mandar.",
    crt: 2,
  },
  { value: "presumido", label: "Lucro Presumido", hint: "Regime normal, com PIS e COFINS cumulativos.", crt: 3 },
  { value: "real", label: "Lucro Real", hint: "Regime normal, com PIS e COFINS não cumulativos.", crt: 3 },
];

/** Código de Regime Tributário (CRT) usado na nota. */
export function getCrt(regime: TaxRegime): number {
  return TAX_REGIMES.find((item) => item.value === regime)?.crt ?? 1;
}

/** Regimes em que o ICMS é calculado na nota (CST), e não pelo Simples (CSOSN). */
export function usesNormalIcms(regime: TaxRegime): boolean {
  return regime === "simples_excess" || regime === "presumido" || regime === "real";
}

/** PIS e COFINS padrão do regime normal (em %). */
export const DEFAULT_CONTRIBUTION_RATES: Record<"presumido" | "real", { pis: number; cofins: number }> = {
  presumido: { pis: 0.65, cofins: 3 },
  real: { pis: 1.65, cofins: 7.6 },
};

export const IE_STATUS_OPTIONS: { value: IeStatus; label: string }[] = [
  { value: "non_contributor", label: "Não contribuinte (pessoa física ou empresa sem inscrição estadual)" },
  { value: "contributor", label: "Contribuinte do ICMS (tem inscrição estadual)" },
  { value: "exempt", label: "Isento de inscrição estadual" },
];

export const SALE_PRESENCE_OPTIONS: { value: SalePresence; label: string }[] = [
  { value: "in_person", label: "Presencial (na loja)" },
  { value: "remote", label: "Pela internet, WhatsApp ou telefone" },
  { value: "marketplace", label: "Por marketplace (Mercado Livre, Shopee...)" },
];

export const FISCAL_STATUS_LABELS: Record<FiscalDocumentStatus, string> = {
  draft: "Rascunho",
  processing: "Enviando",
  authorized: "Autorizada",
  rejected: "Recusada",
  denied: "Denegada",
  cancelled: "Cancelada",
  error: "Não enviada",
};

/** Explicação curta de cada situação, para quem não conhece os termos fiscais. */
export const FISCAL_STATUS_HINTS: Record<FiscalDocumentStatus, string> = {
  draft: "Ainda não foi enviada. Confira os dados e envie para a SEFAZ.",
  processing: "Enviada, esperando a resposta da SEFAZ. Use \"Consultar situação\" em alguns minutos.",
  authorized: "Nota válida. Já pode enviar o PDF (DANFE) e o XML para o cliente.",
  rejected: "A SEFAZ recusou por algum dado errado. Corrija o que está indicado e envie de novo.",
  denied: "A SEFAZ bloqueou a nota por problema no cadastro da empresa ou do cliente. Fale com seu contador.",
  cancelled: "Nota cancelada. Ela não vale mais.",
  error: "Não chegou à SEFAZ. Pode enviar de novo.",
};

export const PROVIDER_OPTIONS: { value: FiscalProviderName; label: string; description: string }[] = [
  {
    value: "dotcompany",
    label: "Dotcompany (principal)",
    description: "Cobra R$ 0,04 por nota autorizada; nota recusada não é cobrada. Tem ambiente de teste.",
  },
  {
    value: "dadosjah",
    label: "Dados Jah (reserva)",
    description: "Use só se a Dotcompany estiver fora do ar. Use outra série para não repetir número.",
  },
];

/** Página do painel da Dotcompany onde se cria a chave da API. */
export const DOTCOMPANY_KEYS_URL = "https://app.dotcompany.com.br/api-dev/keys";

/** Formas de pagamento do sistema → código da nota (tPag). */
export const PAYMENT_CODES: Record<string, string> = {
  cash: "01",
  credit_card: "03",
  debit_card: "04",
  boleto: "15",
  bank_transfer: "18",
  pix: "17",
  /** Fiado: "crédito loja", pago depois. */
  on_account: "05",
  customer_credit: "05",
};

/** Código IBGE de cada estado (usado na chave da nota). */
export const UF_CODES: Record<string, number> = {
  RO: 11, AC: 12, AM: 13, RR: 14, PA: 15, AP: 16, TO: 17,
  MA: 21, PI: 22, CE: 23, RN: 24, PB: 25, PE: 26, AL: 27, SE: 28, BA: 29,
  MG: 31, ES: 32, RJ: 33, SP: 35,
  PR: 41, SC: 42, RS: 43,
  MS: 50, MT: 51, GO: 52, DF: 53,
};

/** Estados do Sul e Sudeste (menos ES): vendem com 7% para N, NE, CO e ES. */
export const SOUTH_SOUTHEAST_STATES = new Set(["SP", "RJ", "MG", "PR", "SC", "RS"]);

/** Origens de mercadoria importada: ICMS interestadual de 4%. */
export const IMPORTED_ORIGINS = new Set([1, 2, 3, 8]);
