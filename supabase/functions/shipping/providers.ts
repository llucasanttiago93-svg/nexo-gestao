import type { SupabaseClient } from "@supabase/supabase-js";

import { createCorreiosProvider } from "./correios/correios.provider.ts";
import { ShippingError } from "./errors.ts";
import { findSecret, findSettings } from "./shipping.repository.ts";

import type { CarrierEnvironment, CorreiosSecret, ProviderName, ShippingProvider } from "./provider.types.ts";

export function createProvider(name: ProviderName, secret: unknown, environment: CarrierEnvironment): ShippingProvider {
  if (name === "correios") return createCorreiosProvider(secret as CorreiosSecret, environment);
  throw new ShippingError("O Melhor Envio ainda não está disponível no Nexo. Use os Correios por enquanto.");
}

/** Transportadora configurada na empresa, já com o acesso. */
export async function loadProvider(admin: SupabaseClient, organizationId: string) {
  const settings = await findSettings(admin, organizationId);
  if (!settings?.correios_card) {
    throw new ShippingError("Ligue o contrato dos Correios em Configurações › Envio e etiquetas antes de gerar etiquetas.");
  }
  const secret = await findSecret(admin, organizationId, "correios");
  return { settings, provider: createProvider("correios", secret, settings.correios_environment) };
}
