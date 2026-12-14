import { PAYMENT_CODES, UF_CODES, getCrt, usesNormalIcms } from "@/features/fiscal/fiscal.constants";
import { buildDet, buildTotals, calculateItems, type CalculatedItem } from "@/features/fiscal/fiscal.items.rules";
import { formatMoneyText } from "@/features/fiscal/fiscal.format";
import { isInterstate, type TaxContext } from "@/features/fiscal/fiscal.tax.rules";
import { detectDocument, digitsOnly } from "@/utils/documents";

import type { FiscalAddress, FiscalDraft, FiscalDraftInput, FiscalIssuer, FiscalRecipient } from "@/features/fiscal/fiscal.draft.types";
import type { InfNFe } from "@/features/fiscal/fiscal.types";

const SIMPLES_NOTICE =
  "DOCUMENTO EMITIDO POR ME OU EPP OPTANTE PELO SIMPLES NACIONAL. NAO GERA DIREITO A CREDITO FISCAL DE IPI.";

export function buildTaxContext(input: FiscalDraftInput): TaxContext {
  const { issuer, recipient, model } = input;

  return {
    regime: issuer.regime,
    model,
    issuerState: issuer.address.state,
    recipientState: recipient?.address?.state || null,
    recipientIeStatus: recipient?.ieStatus ?? "non_contributor",
    icmsRate: issuer.icmsRate,
    simplesCreditRate: issuer.simplesCreditRate,
    pisRate: issuer.pisRate,
    cofinsRate: issuer.cofinsRate,
  };
}

function address(value: FiscalAddress, phone?: string): Record<string, unknown> {
  return {
    xLgr: value.street,
    nro: value.number || "S/N",
    ...(value.complement ? { xCpl: value.complement } : {}),
    xBairro: value.district,
    cMun: value.cityCode,
    xMun: value.city,
    UF: value.state,
    CEP: digitsOnly(value.zipCode),
    cPais: "1058",
    xPais: "Brasil",
    ...(phone ? { fone: digitsOnly(phone) } : {}),
  };
}

function ieIndicator(recipient: FiscalRecipient): number {
  if (recipient.ieStatus === "contributor") return 1;
  if (recipient.ieStatus === "exempt") return 2;
  return 9;
}

function buildDest(input: FiscalDraftInput): Record<string, unknown> | undefined {
  const recipient = input.recipient;
  if (!recipient) return undefined;

  const document = digitsOnly(recipient.document);
  const kind = detectDocument(document);
  const documentField = kind === "cnpj" ? { CNPJ: document } : kind === "cpf" ? { CPF: document } : {};

  if (input.model === "nfce") return kind ? { ...documentField, ...(recipient.name ? { xNome: recipient.name } : {}), indIEDest: 9 } : undefined;

  return {
    ...documentField,
    xNome: recipient.name,
    ...(recipient.address ? { enderDest: address(recipient.address) } : {}),
    indIEDest: ieIndicator(recipient),
    ...(recipient.ieStatus === "contributor" ? { IE: digitsOnly(recipient.stateRegistration) } : {}),
    ...(recipient.email ? { email: recipient.email } : {}),
  };
}

function presenceFields(input: FiscalDraftInput): Record<string, unknown> {
  if (input.model === "nfce" || input.presence === "in_person") return { indPres: 1 };
  if (input.presence === "marketplace" && input.intermediary) return { indPres: 2, indIntermed: 1 };
  return { indPres: 2, indIntermed: 0 };
}

function buildIde(input: FiscalDraftInput): Record<string, unknown> {
  const interstate = isInterstate(buildTaxContext(input));
  const finalConsumer = !input.recipient || input.recipient.ieStatus !== "contributor";

  return {
    cUF: UF_CODES[input.issuer.address.state],
    natOp: "Venda de mercadoria",
    mod: input.model === "nfe" ? 55 : 65,
    tpNF: 1,
    idDest: interstate ? 2 : 1,
    cMunFG: input.issuer.address.cityCode,
    tpImp: input.model === "nfe" ? 1 : 4,
    tpEmis: 1,
    finNFe: 1,
    indFinal: finalConsumer ? 1 : 0,
    ...presenceFields(input),
    procEmi: 0,
    verProc: "Nexo Gestao",
  };
}

function paymentLine(method: string | null, amount: number): Record<string, unknown> {
  const code = (method && PAYMENT_CODES[method]) || "99";
  const card = code === "03" || code === "04" ? { card: { tpIntegra: 2 } } : {};
  const other = code === "99" ? { xPag: "Outros" } : {};
  // indPag 1 = pagamento a prazo (fiado).
  return { indPag: method === "on_account" ? 1 : 0, tPag: code, vPag: amount, ...card, ...other };
}

/** Pagamento dividido vira uma linha por forma (a soma é o total da venda). */
function buildPayment(input: FiscalDraftInput, total: number): Record<string, unknown> {
  const payments = input.payments ?? [];
  const paid = Math.round(payments.reduce((sum, payment) => sum + payment.amount, 0) * 100) / 100;

  if (payments.length > 0 && Math.abs(paid - total) < 0.01) {
    return { detPag: payments.map((payment) => paymentLine(payment.method, payment.amount)) };
  }
  return { detPag: [paymentLine(input.paymentMethod, total)] };
}

function buildAdditionalInfo(input: FiscalDraftInput, items: CalculatedItem[]): string {
  const parts: string[] = [];

  if (!usesNormalIcms(input.issuer.regime)) parts.push(SIMPLES_NOTICE);

  const credit = items.reduce((sum, item) => sum + (item.taxes.icms.kind === "simples" ? item.taxes.icms.creditValue : 0), 0);
  if (credit > 0) {
    parts.push(
      `PERMITE O APROVEITAMENTO DO CREDITO DE ICMS NO VALOR DE ${formatMoneyText(credit)}, CORRESPONDENTE A ALIQUOTA DE ` +
        `${input.issuer.simplesCreditRate}%, NOS TERMOS DO ART. 23 DA LC 123/2006.`,
    );
  }

  if (input.issuer.additionalInfo.trim()) parts.push(input.issuer.additionalInfo.trim());

  return parts.join(" ");
}

/** Grupo do emitente (empresa) no leiaute da nota. Também é enviado ao provedor no cadastro. */
export function buildIssuerEmit(issuer: FiscalIssuer): Record<string, unknown> {

  return {
    CNPJ: digitsOnly(issuer.cnpj),
    xNome: issuer.legalName,
    ...(issuer.tradeName ? { xFant: issuer.tradeName } : {}),
    enderEmit: address(issuer.address, issuer.phone),
    IE: digitsOnly(issuer.stateRegistration),
    ...(issuer.municipalRegistration ? { IM: digitsOnly(issuer.municipalRegistration) } : {}),
    ...(issuer.municipalRegistration && issuer.cnae ? { CNAE: digitsOnly(issuer.cnae) } : {}),
    CRT: getCrt(issuer.regime),
  };
}

/**
 * Monta a nota (infNFe) a partir da venda. Número, série, data de emissão e ambiente
 * são preenchidos na hora do envio.
 */
export function buildFiscalDraft(input: FiscalDraftInput): FiscalDraft {
  const items = calculateItems(buildTaxContext(input), input.items, { discount: input.discount, shipping: input.shipping });
  const totals = buildTotals(items);
  const dest = buildDest(input);
  const infCpl = buildAdditionalInfo(input, items);

  const payload: InfNFe = {
    versao: "4.00",
    ide: buildIde(input),
    emit: buildIssuerEmit(input.issuer),
    ...(dest ? { dest } : {}),
    det: items.map(buildDet),
    total: { ICMSTot: totals },
    transp: { modFrete: input.shipping > 0 ? 0 : 9 },
    pag: buildPayment(input, totals.vNF),
    ...(input.intermediary && input.model === "nfe" && input.presence === "marketplace"
      ? { infIntermed: { CNPJ: digitsOnly(input.intermediary.cnpj), idCadIntTran: input.intermediary.sellerId } }
      : {}),
    ...(infCpl ? { infAdic: { infCpl } } : {}),
  };

  return {
    payload,
    total: totals.vNF,
    recipientName: input.recipient?.name || null,
    recipientDocument: input.recipient ? digitsOnly(input.recipient.document) || null : null,
  };
}
