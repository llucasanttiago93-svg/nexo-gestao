// Converte os dados do Nexo para o formato da API dos Correios (e as respostas de volta).
// Funções puras: testadas em correios.mapper.test.ts.

import type { LabelRequest, Party, TrackingInfo } from "../provider.types.ts";

type Json = Record<string, unknown>;

export const onlyDigits = (value: string | null | undefined) => (value ?? "").replace(/\D/g, "");
const cut = (value: string | null | undefined, max: number) => (value ?? "").trim().slice(0, max);

/** Telefone em DDD + número; celular tem 9 dígitos depois do DDD. */
export function splitPhone(phone: string | null): { ddd: string; number: string; mobile: boolean } | null {
  let digits = onlyDigits(phone);
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  if (digits.length < 10 || digits.length > 11) return null;
  const number = digits.slice(2);
  return { ddd: digits.slice(0, 2), number, mobile: number.length === 9 };
}

/** O que falta no endereço para a etiqueta sair, ou null. */
export function getPartyProblem(party: Party, who: "sender" | "recipient"): string | null {
  const whose = who === "sender" ? "da sua empresa (Configurações › Perfil da empresa)" : "do cliente";
  if (!party.name.trim()) return `Falta o nome ${whose}.`;
  if (onlyDigits(party.zipCode).length !== 8) return `Falta o CEP ${whose}.`;
  if (!party.street?.trim()) return `Falta a rua no endereço ${whose}.`;
  if (!party.number?.trim()) return `Falta o número no endereço ${whose} (use "S/N" se não tiver).`;
  if (!party.city?.trim() || !party.state?.trim()) return `Falta a cidade ou o estado no endereço ${whose}.`;
  if (who === "sender" && ![11, 14].includes(onlyDigits(party.document).length)) {
    return "Falta o CNPJ ou CPF da sua empresa (Configurações › Perfil da empresa).";
  }
  return null;
}

function toCorreiosParty(party: Party): Json {
  const phone = splitPhone(party.phone);
  return {
    nome: cut(party.name, 50),
    ...(phone?.mobile ? { dddCelular: phone.ddd, celular: phone.number } : {}),
    ...(phone && !phone.mobile ? { dddTelefone: phone.ddd, telefone: phone.number } : {}),
    ...(party.email ? { email: cut(party.email, 50) } : {}),
    ...(onlyDigits(party.document) ? { cpfCnpj: onlyDigits(party.document) } : {}),
    endereco: {
      cep: onlyDigits(party.zipCode),
      logradouro: cut(party.street, 50),
      numero: cut(party.number, 10) || "S/N",
      complemento: cut(party.complement, 30),
      bairro: cut(party.district, 30),
      cidade: cut(party.city, 30),
      uf: cut(party.state, 2).toUpperCase(),
    },
  };
}

const money = (value: number) => (Math.round(value * 100) / 100).toFixed(2);
const centimeters = (value: number) => String(Math.max(1, Math.ceil(value)));

/** Corpo da pré-postagem (POST /prepostagem/v1/prepostagens). */
export function buildPrePostagem(request: LabelRequest, card: string): Json {
  const { size } = request;
  const document = request.invoice
    ? { chaveNFe: request.invoice.accessKey, ...(request.invoice.number ? { numeroNotaFiscal: String(request.invoice.number) } : {}) }
    : {
        itensDeclaracaoConteudo: request.items.map((item) => ({
          conteudo: cut(item.name, 80),
          quantidade: String(item.quantity),
          valor: money(item.total),
        })),
      };

  return {
    remetente: toCorreiosParty(request.sender),
    destinatario: toCorreiosParty(request.recipient),
    codigoServico: request.serviceCode,
    numeroCartaoPostagem: card,
    pesoInformado: String(Math.max(1, Math.ceil(size.weightKg * 1000))),
    codigoFormatoObjetoInformado: "2",
    alturaInformada: centimeters(size.heightCm),
    larguraInformada: centimeters(size.widthCm),
    comprimentoInformado: centimeters(size.lengthCm),
    cienteObjetoNaoProibido: 1,
    observacao: `Pedido ${request.orderNumber}`,
    ...document,
  };
}

/** "1.234,56" ou "23,5" ou 23.5 → número; vazio → null. */
export function parseBrazilianNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !value.trim()) return null;
  const number = Number(value.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(number) ? number : null;
}

/** Mensagem de erro dos Correios (vem em "msgs", "mensagem" ou "causa", conforme a API). */
export function readCorreiosError(body: unknown): string | null {
  if (!body || typeof body !== "object") return typeof body === "string" && body.length < 300 ? body : null;
  const data = body as Json;
  if (Array.isArray(data.msgs) && data.msgs.length) return data.msgs.map(String).join(" ");
  for (const key of ["mensagem", "message", "causa"]) {
    if (typeof data[key] === "string" && data[key]) return data[key] as string;
  }
  return null;
}

/** Último andamento do objeto (GET /srorastro/v1/objetos/{codigo}). */
export function readLastEvent(body: unknown): TrackingInfo {
  const objects = (body as Json | null)?.objetos;
  const first = Array.isArray(objects) ? (objects[0] as Json | undefined) : undefined;
  const events = Array.isArray(first?.eventos) ? (first.eventos as Json[]) : [];
  const last = events[0];
  if (!last) return { status: typeof first?.mensagem === "string" ? first.mensagem : null, updatedAt: null };

  const address = ((last.unidade as Json | undefined)?.endereco ?? {}) as Json;
  const place = [address.cidade, address.uf].filter((part) => typeof part === "string" && part).join("/");
  const description = typeof last.descricao === "string" ? last.descricao : "Em andamento";
  return {
    status: place ? `${description} (${place})` : description,
    updatedAt: typeof last.dtHrCriado === "string" ? last.dtHrCriado : null,
  };
}
