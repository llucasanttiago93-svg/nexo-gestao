import { describe, expect, it } from "vitest";

import { buildOrderDocumentHtml, buildOrderMessage } from "@/features/orders/orders.document.format";
import { joinAddress } from "@/utils/address";

import type { OrderDetails } from "@/features/orders/orders.types";

const order: OrderDetails = {
  id: "o1", organizationId: "org", orderNumber: 42, customerId: "c1", customerName: "Ana <Silva>",
  status: "completed", paymentStatus: "paid", paymentMethod: "pix", subtotal: 100, discount: 10, shipping: 0, total: 90,
  notes: null, salesChannel: "store", createdAt: "2026-12-14T12:00:00Z",
  items: [{ id: "i1", orderId: "o1", productId: "p1", productName: "Camisa", sku: "CAM", quantity: 2, unitPrice: 50, discount: 0, totalPrice: 100, createdAt: "" }],
};

describe("documento do pedido", () => {
  it("monta o pedido com itens, desconto e forma de pagamento", () => {
    const html = buildOrderDocumentHtml(order, { name: "Loja X", document: null, phone: null, address: null }, { name: order.customerName, document: null, phone: null, address: null });
    expect(html).toContain("Pedido nº 42");
    expect(html).toContain("Ana &lt;Silva&gt;");
    expect(html).toContain("Desconto");
    expect(html).toContain("Pix");
  });

  it("mensagem de WhatsApp com itens e total", () => {
    const text = buildOrderMessage(order, "Loja X");
    expect(text).toContain("pedido nº 42");
    expect(text).toContain("2x Camisa");
    expect(text).toMatch(/Total: R\$\s90,00/);
  });

  it("junta o endereço sem partes vazias", () => {
    expect(joinAddress({ street: "Rua A", number: "10", district: "Centro", city: "Goiânia", state: "GO" })).toBe("Rua A, 10 - Centro - Goiânia/GO");
    expect(joinAddress({})).toBeNull();
  });
});
