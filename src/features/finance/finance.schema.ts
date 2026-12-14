import { z } from "zod";

/** Formulário "Nova conta a pagar". Os valores ficam como texto, como chegam dos campos. */
export const payableFormSchema = z.object({
  /** "installments": divide o valor em parcelas; "recurring": conta fixa, mesmo valor todo mês. */
  mode: z.enum(["installments", "recurring"]),
  description: z
    .string()
    .min(1, "Informe a descrição.")
    .min(2, "A descrição deve ter pelo menos 2 caracteres."),
  amount: z
    .string()
    .min(1, "Informe o valor.")
    .refine((value) => Number(value) > 0, "O valor deve ser maior que zero."),
  installments: z
    .string()
    .min(1, "Informe o número de parcelas.")
    .refine((value) => Number.isInteger(Number(value)), "Informe um número inteiro.")
    .refine(
      (value) => Number(value) >= 1 && Number(value) <= 120,
      "Escolha entre 1 e 120.",
    ),
  dueDate: z.string().min(1, "Informe o vencimento."),
  categoryId: z.string(),
  notes: z.string(),
});

export type PayableFormValues = z.infer<typeof payableFormSchema>;
