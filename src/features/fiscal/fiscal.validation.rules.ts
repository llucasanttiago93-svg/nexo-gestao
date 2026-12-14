import { UF_CODES, usesNormalIcms } from "@/features/fiscal/fiscal.constants";
import { isValidGtin, isValidNcm } from "@/features/products/products.rules";
import { detectDocument, digitsOnly, isValidCnpj } from "@/utils/documents";

import type { FiscalAddress, FiscalDraftInput, FiscalIssuer, FiscalItemInput } from "@/features/fiscal/fiscal.draft.types";

const CITY_CODE = /^\d{7}$/;

/** O que falta no endereço (texto curto para juntar na frase). */
export function getAddressGaps(address: FiscalAddress | null): string[] {
  if (!address) return ["endereço"];

  const gaps: string[] = [];
  if (!address.street.trim()) gaps.push("rua");
  if (!address.district.trim()) gaps.push("bairro");
  if (!address.city.trim() || !CITY_CODE.test(address.cityCode)) gaps.push("cidade (preencha pelo CEP)");
  if (!UF_CODES[address.state]) gaps.push("estado");
  if (digitsOnly(address.zipCode).length !== 8) gaps.push("CEP");

  return gaps;
}

/** O que falta no cadastro da empresa (CNPJ e endereço, que vêm do Perfil da empresa). */
export function getCompanyProblems(issuer: FiscalIssuer): string[] {
  const problems: string[] = [];
  if (!isValidCnpj(issuer.cnpj)) problems.push("O CNPJ da empresa está vazio ou errado.");

  const gaps = getAddressGaps(issuer.address);
  if (gaps.length) problems.push(`Endereço da empresa incompleto: ${gaps.join(", ")}.`);
  return problems;
}

/** O que falta nos dados fiscais (razão social, inscrição estadual e ICMS do regime normal). */
export function getFiscalDataProblems(issuer: FiscalIssuer): string[] {
  const problems: string[] = [];
  if (!issuer.legalName.trim()) problems.push("Falta a razão social da empresa.");
  if (!digitsOnly(issuer.stateRegistration)) problems.push("Falta a inscrição estadual da empresa.");
  if (usesNormalIcms(issuer.regime) && issuer.icmsRate <= 0) problems.push("Informe a alíquota de ICMS da empresa.");
  return problems;
}

const where = (step: number) => (problem: string) => `${problem.replace(/\.$/, "")} (Notas fiscais › Configurar nota fiscal, etapa ${step}).`;

/** O que falta nos dados da empresa para emitir nota, dizendo em que etapa da configuração corrigir. */
export function getIssuerProblems(issuer: FiscalIssuer): string[] {
  return [...getCompanyProblems(issuer).map(where(1)), ...getFiscalDataProblems(issuer).map(where(2))];
}

function itemProblems(items: FiscalItemInput[]): string[] {
  if (items.length === 0) return ["A nota precisa ter pelo menos um produto."];

  return items.flatMap((item) => {
    const problems: string[] = [];
    if (!item.ncm || !isValidNcm(item.ncm)) problems.push(`Falta o NCM do produto "${item.name}" (cadastro do produto).`);
    if (item.barcode && !isValidGtin(item.barcode)) problems.push(`O código de barras do produto "${item.name}" está errado.`);
    if (item.quantity <= 0 || item.unitPrice <= 0) problems.push(`Quantidade ou preço do produto "${item.name}" está zerado.`);
    return problems;
  });
}

function recipientProblems(input: FiscalDraftInput): string[] {
  const { recipient, model } = input;

  if (model === "nfce") {
    if (recipient?.document && !detectDocument(recipient.document)) return ["O CPF/CNPJ do cliente está errado."];
    return [];
  }

  if (!recipient) return ["A NF-e precisa de um cliente. Escolha o cliente no pedido."];

  const problems: string[] = [];
  if (!recipient.name.trim()) problems.push("Falta o nome do cliente.");
  if (!detectDocument(recipient.document)) problems.push("O CPF/CNPJ do cliente está vazio ou errado (cadastro do cliente).");
  if (recipient.ieStatus === "contributor" && !digitsOnly(recipient.stateRegistration)) {
    problems.push("O cliente é contribuinte, mas falta a inscrição estadual dele.");
  }

  const gaps = getAddressGaps(recipient.address);
  if (gaps.length) problems.push(`Endereço do cliente incompleto: ${gaps.join(", ")} (cadastro do cliente).`);

  return problems;
}

function operationProblems(input: FiscalDraftInput): string[] {
  const problems: string[] = [];

  if (input.model === "nfce" && input.recipient?.ieStatus === "contributor") {
    problems.push("Cliente com inscrição estadual precisa de NF-e, não de NFC-e.");
  }

  if (input.presence === "marketplace" && input.model === "nfe") {
    if (!input.intermediary || !isValidCnpj(input.intermediary.cnpj)) problems.push("Escolha o marketplace da venda.");
    else if (!input.intermediary.sellerId.trim()) problems.push("Informe o nome da sua loja no marketplace.");
  }

  return problems;
}

/** Tudo o que impede a nota de ser aceita pela SEFAZ, em frases simples. Lista vazia = pode enviar. */
export function getDraftProblems(input: FiscalDraftInput): string[] {
  return [...getIssuerProblems(input.issuer), ...recipientProblems(input), ...itemProblems(input.items), ...operationProblems(input)];
}

/** Avisos que não impedem o envio, mas pedem atenção. */
export function getDraftWarnings(input: FiscalDraftInput): string[] {
  const warnings: string[] = [];
  const interstate = input.model === "nfe" && input.recipient?.address && input.recipient.address.state !== input.issuer.address.state;

  if (interstate && usesNormalIcms(input.issuer.regime) && input.recipient?.ieStatus !== "contributor") {
    warnings.push(
      "Venda para consumidor de outro estado: pode haver DIFAL (diferença de ICMS) a pagar para o estado do cliente. Confirme com o contador.",
    );
  }

  return warnings;
}
