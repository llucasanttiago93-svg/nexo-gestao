import { describe, expect, it } from "vitest";

import { buildPurchases } from "@/features/bling-import/bling-import.purchases.rules";
import { buildImportPlan, summarizePlan } from "@/features/bling-import/bling-import.plan.rules";

const purchaseLine = {
  "n° do pedido": "1", data: "03/02/2023", "nome do contato": "Fornecedor X", "cpf/cnpj do contato": "11.222.333/0001-81",
  situacao: "Atendido", sku: "S1", descricao: "Shampoo", quantidade: "5,0000", "valor unitario": "39,0000",
  desconto: "0", "valor frete pedido": "10,00",
};

describe("buildPurchases", () => {
  it("só entram as compras atendidas, com frete no total", () => {
    const { purchases, skipped } = buildPurchases([purchaseLine, { ...purchaseLine, "n° do pedido": "2", situacao: "Em aberto" }]);
    expect(skipped).toBe(1);
    expect(purchases).toHaveLength(1);
    expect(purchases[0]).toMatchObject({ ref: "compra:1", number: 1, date: "2023-02-03", supplierDocument: "11222333000181", total: 205 });
  });
});

describe("buildImportPlan", () => {
  it("avisa as planilhas que faltam e monta o resumo", () => {
    const plan = buildImportPlan({ "pedidos_compra.csv": [purchaseLine] });
    expect(plan.missingFiles).toContain("produtos.csv");
    expect(plan.missingFiles).not.toContain("pedidos_compra.csv");
    const summary = summarizePlan(plan);
    expect(summary.find((line) => line.label === "Compras recebidas")?.count).toBe(1);
    expect(summary.find((line) => line.label === "Vendas antigas")?.count).toBe(0);
  });
});
