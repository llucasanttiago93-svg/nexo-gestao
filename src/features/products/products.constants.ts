/** Unidades de venda mais usadas (as siglas são as aceitas na nota fiscal). */
export const PRODUCT_UNITS = [
  { value: "UN", label: "UN: unidade" },
  { value: "PC", label: "PC: peça" },
  { value: "CX", label: "CX: caixa" },
  { value: "PCT", label: "PCT: pacote" },
  { value: "KIT", label: "KIT: kit" },
  { value: "PAR", label: "PAR: par" },
  { value: "KG", label: "KG: quilo" },
  { value: "G", label: "G: grama" },
  { value: "L", label: "L: litro" },
  { value: "ML", label: "ML: mililitro" },
  { value: "M", label: "M: metro" },
  { value: "M2", label: "M2: metro quadrado" },
] as const;

export type ProductUnit = (typeof PRODUCT_UNITS)[number]["value"];

export const PRODUCT_UNIT_VALUES = PRODUCT_UNITS.map((unit) => unit.value) as [ProductUnit, ...ProductUnit[]];

/** Origem da mercadoria, como pede a nota fiscal. */
export const PRODUCT_ORIGINS = [
  { value: 0, label: "0: Nacional" },
  { value: 1, label: "1: Estrangeira, importada direto por você" },
  { value: 2, label: "2: Estrangeira, comprada no Brasil" },
  { value: 3, label: "3: Nacional com mais de 40% de conteúdo importado" },
  { value: 4, label: "4: Nacional feita por processo produtivo básico" },
  { value: 5, label: "5: Nacional com até 40% de conteúdo importado" },
  { value: 6, label: "6: Estrangeira importada direto, sem similar nacional" },
  { value: 7, label: "7: Estrangeira comprada no Brasil, sem similar nacional" },
  { value: 8, label: "8: Nacional com mais de 70% de conteúdo importado" },
] as const;

/** Valor do filtro "Sem categoria" na lista de produtos. */
export const NO_CATEGORY = "none";

/** Marca, peso e medidas em branco (produto criado por planilha ou nota de compra). */
export const NO_SHIPPING_INFO = { brand: "", weightKg: 0, widthCm: 0, heightCm: 0, lengthCm: 0 } as const;
