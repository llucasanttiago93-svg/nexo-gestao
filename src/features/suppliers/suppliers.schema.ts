import { z } from "zod";

export const supplierSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do fornecedor."),
  email: z
    .string()
    .trim()
    .email("Informe um e-mail válido.")
    .or(z.literal("")),
  phone: z.string().trim(),
  document: z.string().trim(),
  address: z.string().trim(),
  number: z.string().trim(),
  complement: z.string().trim(),
  neighborhood: z.string().trim(),
  city: z.string().trim(),
  state: z.string().trim(),
  zipCode: z.string().trim(),
  notes: z.string().trim(),
});
