import { matchesText } from "@/utils/text-search";

import type { OrderCreateCustomer } from "@/features/orders/orders.types";

const onlyDigits = (value: string | null | undefined) => (value ?? "").replace(/\D/g, "");

/**
 * Clientes que batem com o que foi digitado: nome ou e-mail (sem acento),
 * telefone ou CPF/CNPJ (só os números, com ou sem pontuação).
 */
export function filterOrderCustomers(customers: OrderCreateCustomer[], term: string, limit = 8): OrderCreateCustomer[] {
  const text = term.trim();
  if (!text) return [];

  const digits = onlyDigits(text);
  const byDigits = digits.length >= 3;

  return customers
    .filter((customer) =>
      matchesText(text, [customer.name, customer.email]) ||
      (byDigits && (onlyDigits(customer.phone).includes(digits) || onlyDigits(customer.document).includes(digits))))
    .slice(0, limit);
}
