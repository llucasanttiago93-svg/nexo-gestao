import { describe, expect, it } from "vitest";

import { base64ToBlob, fileToBase64, getFileExtension } from "@/utils/files";

describe("files", () => {
  it("converte para base64", async () => {
    expect(await fileToBase64(new Blob(["Nexo"]))).toBe("TmV4bw==");
  });

  it("lê a extensão", () => {
    expect(getFileExtension("certificado.PFX")).toBe("pfx");
    expect(getFileExtension("sem-extensao")).toBe("");
  });

  it("volta do base64 para arquivo", async () => {
    const blob = base64ToBlob("TmV4bw==", "application/pdf");
    expect(blob.type).toBe("application/pdf");
    expect(await blob.text()).toBe("Nexo");
  });
});
