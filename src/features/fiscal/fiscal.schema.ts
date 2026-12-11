import { z } from "zod";

const series = z.number({ message: "Informe a série (0 a 999)." }).int().min(0, "Série de 0 a 999.").max(999, "Série de 0 a 999.");
const nextNumber = z
  .number({ message: "Informe o próximo número." })
  .int("Use número inteiro.")
  .min(1, "O número começa em 1.")
  .max(999_999_999, "Número grande demais.");
const rate = z.number({ message: "Informe a alíquota (0 a 100)." }).min(0, "Use 0 a 100.").max(100, "Use 0 a 100.");

export const fiscalSettingsSchema = z
  .object({
    taxRegime: z.enum(["mei", "simples", "simples_excess", "presumido", "real"]),
    legalName: z.string().trim().min(2, "Informe a razão social (o nome que está no CNPJ)."),
    stateRegistration: z.string().trim().refine((value) => value.replace(/\D/g, "").length >= 2, "Informe a inscrição estadual."),
    municipalRegistration: z.string().trim(),
    cnae: z.string().trim(),
    environment: z.enum(["homologation", "production"]),
    nfeSeries: series,
    nfeNextNumber: nextNumber,
    nfceSeries: series,
    nfceNextNumber: nextNumber,
    icmsRate: rate,
    simplesCreditRate: rate,
    pisRate: rate.nullable(),
    cofinsRate: rate.nullable(),
    additionalInfo: z.string().trim().max(2000, "Texto grande demais (até 2000 letras)."),
  })
  .refine((data) => !["presumido", "real"].includes(data.taxRegime) || data.icmsRate > 0, {
    path: ["icmsRate"],
    message: "No regime normal, informe a alíquota de ICMS do seu estado (ex.: 18).",
  });

export type FiscalSettingsFormData = z.infer<typeof fiscalSettingsSchema>;
