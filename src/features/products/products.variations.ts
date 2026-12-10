import type { Product, VariationAttributes } from "@/features/products/products.types";

/** Um atributo digitado na tela: nome e valores separados por vírgula. */
export interface AttributeInput {
  name: string;
  values: string;
}

export interface VariationDraft {
  attributes: VariationAttributes;
  name: string;
  sku: string;
}

export const MAX_ATTRIBUTES = 3;
export const MAX_VARIATIONS_PER_BATCH = 100;

/** "Azul, Preto,, azul " → ["Azul", "Preto"] (sem vazios nem repetidos). */
export function parseAttributeValues(text: string): string[] {
  const seen = new Set<string>();

  return text
    .split(",")
    .map((value) => value.trim())
    .filter((value) => {
      const key = value.toLowerCase();
      if (!value || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/** Atributos válidos: com nome e pelo menos um valor. */
export function normalizeAttributes(inputs: AttributeInput[]): { name: string; values: string[] }[] {
  return inputs
    .map((input) => ({ name: input.name.trim(), values: parseAttributeValues(input.values) }))
    .filter((attribute) => attribute.name && attribute.values.length > 0);
}

/** Todas as combinações: Cor (Azul, Preto) × Tamanho (P, M) → 4 combinações. */
export function buildCombinations(attributes: { name: string; values: string[] }[]): VariationAttributes[] {
  if (attributes.length === 0) return [];

  return attributes.reduce<VariationAttributes[]>(
    (combinations, attribute) =>
      combinations.flatMap((combination) =>
        attribute.values.map((value) => ({ ...combination, [attribute.name]: value })),
      ),
    [{}],
  );
}

/** "Azul / M" */
export function formatVariationLabel(attributes: VariationAttributes | null): string {
  return attributes ? Object.values(attributes).join(" / ") : "";
}

/** Trecho do SKU: "Azul Marinho" → "AZULMA" (sem acento, até 6 letras). */
function skuPart(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 6);
}

export function buildVariationSku(parentSku: string, attributes: VariationAttributes): string {
  return [parentSku.trim(), ...Object.values(attributes).map(skuPart)].filter(Boolean).join("-");
}

function sameAttributes(a: VariationAttributes | null, b: VariationAttributes): boolean {
  if (!a) return false;
  const keys = Object.keys(b);

  return keys.length === Object.keys(a).length &&
    keys.every((key) => (a[key] ?? "").toLowerCase() === b[key].toLowerCase());
}

/** Variações a criar, sem repetir as que o produto já tem. */
export function buildVariationDrafts(
  parent: Pick<Product, "name" | "sku">,
  inputs: AttributeInput[],
  existing: Pick<Product, "variationAttributes">[],
): VariationDraft[] {
  return buildCombinations(normalizeAttributes(inputs))
    .filter((combination) => !existing.some((variation) => sameAttributes(variation.variationAttributes, combination)))
    .map((attributes) => ({
      attributes,
      name: `${parent.name.trim()} - ${formatVariationLabel(attributes)}`,
      sku: buildVariationSku(parent.sku, attributes),
    }));
}
