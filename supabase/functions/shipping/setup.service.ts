// Liga o contrato dos Correios: testa o acesso e guarda (o código de acesso vai cifrado).

import { ShippingError } from "./errors.ts";
import { createProvider } from "./providers.ts";
import { saveSecret, saveSettings } from "./shipping.repository.ts";

import type { Clients } from "./labels.service.ts";
import type { CarrierEnvironment, CorreiosSecret } from "./provider.types.ts";

type Json = Record<string, unknown>;

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

function readCorreiosSecret(body: Json): CorreiosSecret {
  const secret = { user: text(body.user), accessCode: text(body.accessCode), card: text(body.card).replace(/\D/g, "") };
  if (!secret.user) throw new ShippingError("Informe o usuário do Meu Correios (o mesmo do site dos Correios).");
  if (!secret.accessCode) throw new ShippingError("Informe o código de acesso à API (gerado no site CWS dos Correios).");
  if (!secret.card) throw new ShippingError("Informe o número do cartão de postagem do contrato.");
  return secret;
}

export async function connectCorreios(clients: Clients, body: Json) {
  const secret = readCorreiosSecret(body);
  const environment: CarrierEnvironment = body.environment === "homologation" ? "homologation" : "production";

  const account = await createProvider("correios", secret, environment).verify();
  await saveSecret(clients.admin, clients.organizationId, "correios", secret);
  await saveSettings(clients.admin, clients.organizationId, {
    provider: "correios",
    correios_environment: environment,
    correios_user: secret.user,
    correios_card: secret.card,
    correios_contract: account.contract,
    correios_dr: account.dr,
    correios_connected_at: new Date().toISOString(),
  });

  return { contract: account.contract, card: secret.card };
}
