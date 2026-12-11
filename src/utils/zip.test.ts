import { describe, expect, it } from "vitest";

import { crc32, createZip } from "@/utils/zip";

const text = (value: string) => new TextEncoder().encode(value);

describe("zip", () => {
  it("calcula o CRC32 padrão", () => {
    expect(crc32(text("123456789"))).toBe(0xcbf43926);
  });

  it("monta o arquivo com cabeçalhos e diretório", () => {
    const zip = createZip([
      { name: "a.xml", data: text("<a/>") },
      { name: "pasta/b.xml", data: text("<b/>") },
    ]);
    const view = new DataView(zip.buffer);

    expect(view.getUint32(0, true)).toBe(0x04034b50);
    const end = zip.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    const directoryOffset = view.getUint32(end + 16, true);
    expect(view.getUint32(directoryOffset, true)).toBe(0x02014b50);
  });

  it("zip vazio continua válido", () => {
    expect(createZip([])).toHaveLength(22);
  });
});
