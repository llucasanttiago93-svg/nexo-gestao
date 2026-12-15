import { describe, expect, it } from "vitest";

import {
  buildPrePostagem,
  getPartyProblem,
  parseBrazilianNumber,
  readCorreiosError,
  readLastEvent,
  splitPhone,
} from "./correios.mapper.ts";

import type { LabelRequest, Party } from "../provider.types.ts";

const sender: Party = {
  name: "Loja Exemplo", document: "12.345.678/0001-90", phone: "(11) 3333-4444", email: "loja@exemplo.com",
  zipCode: "01001-000", street: "Praça da Sé", number: "100", complement: null, district: "Sé", city: "São Paulo", state: "sp",
};
const recipient: Party = { ...sender, name: "Maria", document: "123.456.789-09", phone: "+55 (21) 98888-7777", zipCode: "20040-002", state: "RJ" };

const request: LabelRequest = {
  serviceCode: "03298",
  orderNumber: 42,
  sender,
  recipient,
  size: { weightKg: 0.35, widthCm: 15, heightCm: 9.2, lengthCm: 20 },
  items: [{ name: "Camiseta", quantity: 2, total: 99.8 }],
  invoice: null,
};

describe("dados para os Correios", () => {
  it("separa DDD e número; celular tem 9 dígitos; tira o 55 do Brasil", () => {
    expect(splitPhone("(11) 3333-4444")).toEqual({ ddd: "11", number: "33334444", mobile: false });
    expect(splitPhone("+55 21 98888-7777")).toEqual({ ddd: "21", number: "988887777", mobile: true });
    expect(splitPhone("1234")).toBeNull();
  });

  it("diz o que falta no endereço", () => {
    expect(getPartyProblem(sender, "sender")).toBeNull();
    expect(getPartyProblem({ ...recipient, zipCode: "123" }, "recipient")).toContain("CEP do cliente");
    expect(getPartyProblem({ ...recipient, number: "" }, "recipient")).toContain("S/N");
    expect(getPartyProblem({ ...sender, document: null }, "sender")).toContain("CNPJ");
  });

  it("monta a pré-postagem com peso em gramas, medidas inteiras e declaração de conteúdo", () => {
    const body = buildPrePostagem(request, "0067599079");
    expect(body.pesoInformado).toBe("350");
    expect(body.alturaInformada).toBe("10");
    expect(body.numeroCartaoPostagem).toBe("0067599079");
    expect(body.itensDeclaracaoConteudo).toEqual([{ conteudo: "Camiseta", quantidade: "2", valor: "99.80" }]);
    const destinatario = body.destinatario as { celular: string; endereco: { cep: string; uf: string } };
    expect(destinatario.celular).toBe("988887777");
    expect(destinatario.endereco.cep).toBe("20040002");
    expect((body.remetente as { endereco: { uf: string } }).endereco.uf).toBe("SP");
  });

  it("com nota fiscal, manda a chave no lugar da declaração", () => {
    const body = buildPrePostagem({ ...request, invoice: { number: 1049, accessKey: "3".repeat(44) } }, "1");
    expect(body.chaveNFe).toHaveLength(44);
    expect(body.numeroNotaFiscal).toBe("1049");
    expect(body.itensDeclaracaoConteudo).toBeUndefined();
  });

  it("lê números e mensagens no formato dos Correios", () => {
    expect(parseBrazilianNumber("1.234,56")).toBe(1234.56);
    expect(parseBrazilianNumber("23,5")).toBe(23.5);
    expect(parseBrazilianNumber("")).toBeNull();
    expect(readCorreiosError({ msgs: ["CEP inválido."] })).toBe("CEP inválido.");
    expect(readCorreiosError({ mensagem: "Serviço não habilitado" })).toBe("Serviço não habilitado");
  });

  it("pega o último andamento do rastreio", () => {
    const body = { objetos: [{ eventos: [{ descricao: "Objeto entregue ao destinatário", dtHrCriado: "2026-12-10T14:00:00", unidade: { endereco: { cidade: "Rio de Janeiro", uf: "RJ" } } }] }] };
    expect(readLastEvent(body)).toEqual({ status: "Objeto entregue ao destinatário (Rio de Janeiro/RJ)", updatedAt: "2026-12-10T14:00:00" });
    expect(readLastEvent({ objetos: [{ mensagem: "Objeto não encontrado" }] }).status).toBe("Objeto não encontrado");
  });
});
