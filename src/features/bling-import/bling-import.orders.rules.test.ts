import { describe, expect, it } from "vitest";

import { buildOrders, getSoldProductNames, mapBlingOrderStatus, markRecentAsOpen } from "@/features/bling-import/bling-import.orders.rules";

const line = {
  "numero pedido": "10", data: "02/03/2023", "nome comprador": "Ana", "cpf/cnpj comprador": "529.982.247-25",
  produto: "Shampoo", sku: "S1", quantidade: "2,0000", "valor unitario": "50,0000", "valor total": "100,0000",
  "total pedido": "165,0000", "valor frete pedido": "15,0000", "valor desconto pedido": "10%",
  "forma pagamento": "Pix - Inter", observacoes: "Entrega Pac",
};

describe("buildOrders", () => {
  it("junta as linhas do mesmo pedido e calcula desconto em %", () => {
    const records = [line, { ...line, produto: "Máscara", sku: "M1", quantidade: "1,0000", "valor unitario": "60,0000", "valor total": "60,0000" }];
    const { orders } = buildOrders(records, new Map());
    expect(orders).toHaveLength(1);
    expect(orders[0]).toMatchObject({
      ref: "pedido:10", date: "2023-03-02", customerDocument: "52998224725", paymentMethod: "pix",
      paymentStatus: "paid", discount: 16, shipping: 15, total: 165,
    });
    expect(orders[0].items.map((item) => [item.name, item.quantity, item.total])).toEqual([["Shampoo", 2, 100], ["Máscara", 1, 60]]);
    expect(orders[0].notes).toContain("Pedido nº 10 no Bling.");
  });

  it("pedido com fiado em aberto fica pendente; forma desconhecida vai para a observação", () => {
    const { orders } = buildOrders([{ ...line, "forma pagamento": "Amostra Tiktok" }], new Map([["10", "pending"]]));
    expect(orders[0].paymentStatus).toBe("pending");
    expect(orders[0].paymentMethod).toBe("other");
    expect(orders[0].notes).toContain("Pagamento no Bling: Amostra Tiktok");
  });

  it("pedido com todas as contas canceladas entra cancelado; o resto, concluído", () => {
    const { orders } = buildOrders([line], new Map(), new Set(["10"]));
    expect(orders[0].status).toBe("cancelled");
    expect(buildOrders([line], new Map()).orders[0].status).toBe("completed");
  });

  it("usa a situação do Bling quando ela vem na planilha", () => {
    expect(buildOrders([{ ...line, situacao: "Em aberto" }], new Map()).orders[0].status).toBe("pending");
    expect(mapBlingOrderStatus("Em digitação")).toBe("pending");
    expect(mapBlingOrderStatus("Entrega")).toBe("shipped");
    expect(mapBlingOrderStatus("Em andamento")).toBe("processing");
    expect(mapBlingOrderStatus("Atendido")).toBe("completed");
    expect(mapBlingOrderStatus("Venda Agenciada")).toBe("completed");
    expect(mapBlingOrderStatus("")).toBeNull();
  });

  it("vendas concluídas a partir da data escolhida entram em aberto", () => {
    const { orders } = buildOrders(
      [line, { ...line, "numero pedido": "11", data: "05/03/2023" }, { ...line, "numero pedido": "12", data: "06/03/2023" }],
      new Map(),
      new Set(["12"]),
    );
    expect(markRecentAsOpen(orders, "2023-03-05").map((order) => order.status)).toEqual(["completed", "pending", "cancelled"]);
    expect(markRecentAsOpen(orders, "")).toBe(orders);
  });

  it("pedido sem data fica de fora", () => {
    expect(buildOrders([{ ...line, data: "" }], new Map())).toEqual({ orders: [], skipped: 1 });
  });

  it("lista os nomes vendidos em minúsculas", () => {
    expect(getSoldProductNames([line])).toEqual(new Set(["shampoo"]));
  });
});
