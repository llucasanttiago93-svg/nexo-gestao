import { unzipSync } from "fflate";

/**
 * Lê os arquivos de um .zip. `accept` escolhe quais abrir pelo nome
 * (os outros nem são descompactados). Devolve nome (sem pastas) → conteúdo.
 */
export function readZip(data: Uint8Array, accept: (name: string) => boolean): Map<string, Uint8Array> {
  const files = unzipSync(data, { filter: (file) => accept(baseName(file.name)) });
  return new Map(Object.entries(files).map(([name, content]) => [baseName(name), content]));
}

/** Só os nomes dos arquivos de um .zip (sem descompactar nada). */
export function listZipNames(data: Uint8Array): string[] {
  const names: string[] = [];
  unzipSync(data, { filter: (file) => { names.push(baseName(file.name)); return false; } });
  return names;
}

function baseName(path: string): string {
  return path.split("/").pop() ?? path;
}

/** Texto UTF-8 de um arquivo (tira o BOM do começo, se houver). */
export function decodeText(data: Uint8Array): string {
  return new TextDecoder("utf-8").decode(data).replace(/^\uFEFF/, "");
}
