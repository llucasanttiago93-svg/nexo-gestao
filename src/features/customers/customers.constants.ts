import type { CustomerIeStatus } from "@/features/customers/customers.types";

/** Situação do cliente perante o ICMS, em palavras simples. */
export const CUSTOMER_IE_STATUS_OPTIONS: { value: CustomerIeStatus; label: string }[] = [
  { value: "non_contributor", label: "Não contribuinte (pessoa física ou empresa sem inscrição estadual)" },
  { value: "contributor", label: "Contribuinte do ICMS (tem inscrição estadual)" },
  { value: "exempt", label: "Isento de inscrição estadual" },
];
