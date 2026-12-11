import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do cliente."),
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
  cityCode: z
    .string()
    .trim()
    .regex(/^(\d{7})?$/, "O código da cidade tem 7 números. Digite o CEP para preencher sozinho."),
  ieStatus: z.enum(["contributor", "exempt", "non_contributor"]),
  stateRegistration: z.string().trim(),
  notes: z.string().trim(),
}).refine((data) => data.ieStatus !== "contributor" || data.stateRegistration.replace(/\D/g, "").length >= 2, {
  path: ["stateRegistration"],
  message: "Informe a inscrição estadual do cliente.",
});
