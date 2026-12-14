import { describe, expect, it } from "vitest";

import {
  buildFinanceSetup,
  buildPayables,
  buildReceivables,
  getOpenOrders,
  parseDocumentNumber,
} from "@/features/bling-import/bling-import.finance.rules";

const receivable = {
  id: "1", cliente: "Ana", "cpf/cnpj": "", "numero documento": "007759/01", situacao: "aberto",
  "data vencimento": "29/11/2026", "valor documento": "70,00", "valor recebido": "0,00",
  categoria: "Vendas de Produtos", "conta financeira": "Banco Inter", "forma pagamento": "Fiado (Prazo)",
};
const payable = {
  id: "9", fornecedor: "Imobiliária", situacao: "pago", "data vencimento": "10/02/2023", "data liquidacao": "11/02/2023",
  "valor documento": "400,00", "valor pago": "400,00", categoria: "Aluguel", "conta financeira": "Caixa",
  historico: "[Transferência entre Sistemas] Aluguel da loja",
};

describe("parseDocumentNumber", () => {
  it("lê pedido e parcela", () => {
    expect(parseDocumentNumber("007759/01")).toEqual({ order: "7759", installment: "01" });
    expect(parseDocumentNumber("")).toBeNull();
  });
});

describe("buildReceivables", () => {
  it("só entra o que está em aberto ou pago em parte, ligado ao pedido", () => {
    const bills = buildReceivables([receivable, { ...receivable, id: "2", situacao: "pago" }, { ...receivable, id: "3", situacao: "parcial", "valor recebido": "20,00" }]);
    expect(bills.map((bill) => [bill.ref, bill.status, bill.paidAmount])).toEqual([["receber:1", "open", 0], ["receber:3", "partially_paid", 20]]);
    expect(bills[0]).toMatchObject({ orderRef: "pedido:7759", dueDate: "2026-11-29", amount: 70, description: "Pedido #7759 do Bling (parcela 01)", paymentMethod: "on_account" });
  });

  it("pedido com parcela parcial fica parcial; só aberta fica pendente", () => {
    const bills = buildReceivables([receivable, { ...receivable, id: "3", "numero documento": "000010/01", situacao: "parcial", "valor recebido": "5,00" }]);
    expect(getOpenOrders(bills)).toEqual(new Map([["7759", "pending"], ["10", "partially_paid"]]));
  });
});

describe("buildPayables", () => {
  it("pagas entram com data de pagamento; histórico sem o prefixo do Bling", () => {
    const [bill] = buildPayables([payable, { ...payable, id: "10", situacao: "cancelada" }]);
    expect(bill).toMatchObject({ ref: "pagar:9", status: "paid", paidAmount: 400, paidAt: "2023-02-11", description: "Aluguel da loja", notes: "Fornecedor: Imobiliária" });
  });
});

describe("buildFinanceSetup", () => {
  it("cria as contas usadas e as categorias de entrada e saída", () => {
    const setup = buildFinanceSetup(buildReceivables([receivable]), buildPayables([payable]));
    expect(setup.accounts).toEqual([{ name: "Banco Inter", type: "bank" }, { name: "Caixa", type: "cash" }]);
    expect(setup.categories).toEqual([{ name: "Vendas de Produtos", type: "income" }, { name: "Aluguel", type: "expense" }]);
  });
});
