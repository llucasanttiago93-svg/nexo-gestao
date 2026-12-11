import { describe, expect, it } from "vitest";

import { buildWhatsAppUrl } from "@/utils/whatsapp";

describe("link do WhatsApp", () => {
  it("coloca o 55 do Brasil quando falta", () => {
    expect(buildWhatsAppUrl("(11) 99999-8888", "Olá")).toBe("https://wa.me/5511999998888?text=Ol%C3%A1");
  });

  it("mantém o número que já tem código do país", () => {
    expect(buildWhatsAppUrl("+55 11 99999-8888", "a b")).toBe("https://wa.me/5511999998888?text=a%20b");
  });

  it("sem telefone, deixa a pessoa escolher o contato", () => {
    expect(buildWhatsAppUrl(null, "x")).toBe("https://wa.me/?text=x");
  });
});
