import { describe, expect, it } from "vitest";

import { fileToBase64, getFileExtension } from "@/utils/files";

describe("files", () => {
  it("converte para base64", async () => {
    expect(await fileToBase64(new Blob(["Nexo"]))).toBe("TmV4bw==");
  });

  it("lê a extensão", () => {
    expect(getFileExtension("certificado.PFX")).toBe("pfx");
    expect(getFileExtension("sem-extensao")).toBe("");
  });
});
