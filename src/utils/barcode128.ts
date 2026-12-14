/**
 * Código de barras Code 128 (subconjunto B: letras, números e símbolos comuns).
 * Qualquer leitor de código de barras lê; serve para SKU e para GTIN/EAN.
 */
export const CODE128_PATTERNS = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213",
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132",
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211",
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331",
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111",
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214",
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141",
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141",
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112",
];

const START_B = 104;
const STOP = 106;

/** Só aceita caracteres que o Code 128 B tem (espaço até "~"). */
export function canEncode128(text: string): boolean {
  return text.length > 0 && [...text].every((char) => char.charCodeAt(0) >= 32 && char.charCodeAt(0) <= 126);
}

/** Valores do código: início, dados, dígito verificador e fim. */
export function encode128Values(text: string): number[] {
  if (!canEncode128(text)) throw new Error("Use só letras sem acento, números e símbolos simples no código.");
  const data = [...text].map((char) => char.charCodeAt(0) - 32);
  const checksum = data.reduce((sum, value, index) => sum + value * (index + 1), START_B) % 103;
  return [START_B, ...data, checksum, STOP];
}

/** Larguras alternadas barra/espaço (em módulos), começando por barra. */
export function encode128Widths(text: string): number[] {
  return encode128Values(text).flatMap((value) => [...CODE128_PATTERNS[value]].map(Number));
}

/** Desenho do código em SVG (largura em módulos; a altura é proporcional). */
export function barcode128Svg(text: string, height = 40): string {
  const widths = encode128Widths(text);
  const quiet = 10;
  let x = quiet;
  const bars: string[] = [];
  widths.forEach((width, index) => {
    if (index % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${width}" height="${height}"/>`);
    x += width;
  });
  const total = x + quiet;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${height}" preserveAspectRatio="none" width="100%" height="100%">${bars.join("")}</svg>`;
}
