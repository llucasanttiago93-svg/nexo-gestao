import { describe, expect, it } from "vitest";

import { buildLabelsHtml, countLabels, labelCode } from "@/features/products/products.labels.format";

describe("etiquetas", () => {
  it("usa o GTIN quando tem, senão o código do produto", () => {
    expect(labelCode("7891234567895", "CAM-01")).toBe("7891234567895");
    expect(labelCode(null, "CAM-01")).toBe("CAM-01");
    expect(labelCode(null, "Ação")).toBe("");
  });

  it("repete pela quantidade e escapa o nome", () => {
    const html = buildLabelsHtml([{ name: "Camisa <M>", price: 49.9, code: "A1", quantity: 3 }], "a4");
    expect(html.match(/class="label"/g)).toHaveLength(3);
    expect(html).toContain("Camisa &lt;M&gt;");
    expect(countLabels([{ quantity: 3 }, { quantity: 2.7 }, { quantity: -1 }])).toBe(5);
  });
});
