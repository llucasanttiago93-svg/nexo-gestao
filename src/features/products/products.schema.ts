import { z } from "zod";

import { PRODUCT_UNIT_VALUES } from "@/features/products/products.constants";
import { isValidCest, isValidGtin, isValidNcm, toOptionalDigits } from "@/features/products/products.rules";

/** Campo opcional só de números: vazio passa; preenchido precisa passar na conferência. */
function optionalDigits(check: (digits: string) => boolean, message: string) {
  return z.string().refine((value) => {
    const digits = toOptionalDigits(value);
    return digits === null || check(digits);
  }, message);
}

export const productSchema = z.object({
  name: z
    .string()
    .min(2, "O nome deve ter pelo menos 2 caracteres."),

  /** Opcional: em branco, o sistema cria um código (generateSku). */
  sku: z
    .string()
    .trim()
    .refine((value) => value === "" || value.length >= 2, "O código precisa ter pelo menos 2 caracteres (ou deixe em branco)."),

  /** Opcional: vazio = sem categoria. */
  categoryId: z.string(),

  price: z
    .number()
    .positive("O preço deve ser maior que zero."),

  costPrice: z
    .number()
    .min(0, "O preço de custo não pode ser negativo."),

  stock: z
    .number()
    .int("O estoque deve ser um número inteiro.")
    .min(0, "O estoque não pode ser negativo."),

  minStock: z
    .number()
    .int("O estoque mínimo deve ser um número inteiro.")
    .min(0, "O estoque mínimo não pode ser negativo."),

  status: z.enum(["active", "inactive"]),

  barcode: optionalDigits(
    isValidGtin,
    "Código de barras inválido. Confira os números da etiqueta (8, 12, 13 ou 14 números).",
  ),

  ncm: optionalDigits(isValidNcm, "O NCM tem 8 números (ex.: 6109.10.00)."),

  cest: optionalDigits(isValidCest, "O CEST tem 7 números (ex.: 28.038.00)."),

  unit: z.enum(PRODUCT_UNIT_VALUES, { message: "Escolha a unidade de venda." }),

  origin: z.number().int().min(0).max(8),

  icmsSt: z.boolean(),

  /** Para frete e marketplaces. Opcionais (0 = não informado). */
  brand: z.string().trim().max(60, "A marca pode ter no máximo 60 letras."),
  weightKg: z.number({ message: "Informe o peso em kg (ou 0)." }).min(0, "O peso não pode ser negativo.").max(1000, "Confira o peso: está em kg?"),
  widthCm: z.number({ message: "Informe a largura em cm (ou 0)." }).min(0, "A medida não pode ser negativa.").max(500, "Confira a medida: está em cm?"),
  heightCm: z.number({ message: "Informe a altura em cm (ou 0)." }).min(0, "A medida não pode ser negativa.").max(500, "Confira a medida: está em cm?"),
  lengthCm: z.number({ message: "Informe o comprimento em cm (ou 0)." }).min(0, "A medida não pode ser negativa.").max(500, "Confira a medida: está em cm?"),
});

export type ProductFormData = z.infer<typeof productSchema>;