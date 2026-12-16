import { describe, expect, it } from "vitest";

import { defaultFinishStatus, FINISH_STATUS_OPTIONS } from "@/features/pos/pos.status.rules";

describe("defaultFinishStatus", () => {
  it("venda sem entrega já vem como Concluído", () => {
    expect(defaultFinishStatus("none", 0)).toBe("completed");
  });

  it("com Correios, motoboy ou frete com valor vem como Em processamento", () => {
    expect(defaultFinishStatus("correios", 0)).toBe("processing");
    expect(defaultFinishStatus("own_courier", 0)).toBe("processing");
    expect(defaultFinishStatus("manual", 15)).toBe("processing");
  });
});

describe("FINISH_STATUS_OPTIONS", () => {
  it("não oferece Em aberto nem Cancelado (para isso existem Deixar em aberto e Limpar)", () => {
    const values = FINISH_STATUS_OPTIONS.map((option) => option.value);
    expect(values).toEqual(["completed", "processing", "shipped"]);
  });
});
