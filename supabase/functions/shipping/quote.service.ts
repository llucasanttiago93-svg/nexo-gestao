// Cotação antes de existir o pedido (Novo pedido e PDV): só o CEP do destino e o pacote.

import { onlyDigits } from "./correios/correios.mapper.ts";
import { CarrierUnavailableError, ShippingError, UNAVAILABLE } from "./errors.ts";
import { findSender } from "./order-source.repository.ts";
import { getPackageProblem, readPackage } from "./package.rules.ts";
import { loadProvider } from "./providers.ts";

import type { Clients } from "./labels.service.ts";

type Json = Record<string, unknown>;

/** Preço e prazo de cada serviço do contrato, do endereço da empresa até o CEP informado. */
export async function quoteByZip(clients: Clients, body: Json) {
  const zipCode = onlyDigits(typeof body.zipCode === "string" ? body.zipCode : "");
  if (zipCode.length !== 8) throw new ShippingError("Informe o CEP de entrega (8 números).");

  const size = readPackage(body.package);
  const sizeProblem = getPackageProblem(size);
  if (sizeProblem) throw new ShippingError(sizeProblem);

  const sender = await findSender(clients.admin, clients.organizationId);
  if (onlyDigits(sender.zipCode).length !== 8) {
    throw new ShippingError("Falta o CEP da sua empresa (Configurações › Perfil da empresa).");
  }

  const { settings, provider } = await loadProvider(clients.admin, clients.organizationId);
  return Promise.all(
    settings.correios_services.map((service) => provider.quote({ from: sender.zipCode ?? "", to: zipCode, size, service })),
  ).catch((error) => {
    if (error instanceof CarrierUnavailableError) throw new ShippingError(UNAVAILABLE, 503);
    throw error;
  });
}
