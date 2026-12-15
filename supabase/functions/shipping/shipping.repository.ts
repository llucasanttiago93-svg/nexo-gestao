// Leitura e gravação no banco com a chave de serviço (sempre filtrando pela empresa).

import type { SupabaseClient } from "@supabase/supabase-js";

import { decryptSecret, encryptSecret } from "./crypto.ts";
import { ShippingError } from "./errors.ts";

import type { CarrierEnvironment, ProviderName } from "./provider.types.ts";

export interface SettingsRow {
  provider: ProviderName;
  correios_environment: CarrierEnvironment;
  correios_card: string | null;
  correios_services: { code: string; name: string }[];
}

export interface ShipmentRow {
  id: string;
  order_id: string;
  carrier: string;
  source: string;
  status: string;
  tracking_code: string | null;
  provider_ref: string | null;
}

function fail(context: string, error: unknown): never {
  console.error(context, error);
  throw new ShippingError("Não foi possível acessar os dados do envio. O responsável pelo sistema foi avisado.", 500);
}

export async function findSettings(admin: SupabaseClient, organizationId: string): Promise<SettingsRow | null> {
  const { data, error } = await admin
    .from("shipping_settings")
    .select("provider, correios_environment, correios_card, correios_services")
    .eq("organization_id", organizationId)
    .maybeSingle();
  if (error) fail("Erro ao ler shipping_settings", error);
  return data as SettingsRow | null;
}

export async function saveSettings(admin: SupabaseClient, organizationId: string, values: Record<string, unknown>) {
  const { error } = await admin
    .from("shipping_settings")
    .upsert({ organization_id: organizationId, ...values, updated_at: new Date().toISOString() }, { onConflict: "organization_id" });
  if (error) fail("Erro ao gravar shipping_settings", error);
}

export async function saveSecret(admin: SupabaseClient, organizationId: string, provider: ProviderName, secret: unknown) {
  const { error } = await admin.from("shipping_provider_credentials").upsert({
    organization_id: organizationId,
    provider,
    secret_encrypted: await encryptSecret(secret),
    updated_at: new Date().toISOString(),
  });
  if (error) fail("Erro ao gravar shipping_provider_credentials", error);
}

export async function findSecret<T>(admin: SupabaseClient, organizationId: string, provider: ProviderName): Promise<T> {
  const { data, error } = await admin
    .from("shipping_provider_credentials")
    .select("secret_encrypted")
    .eq("organization_id", organizationId)
    .eq("provider", provider)
    .maybeSingle();
  if (error) fail("Erro ao ler shipping_provider_credentials", error);
  if (!data) throw new ShippingError("Ligue o contrato dos Correios em Configurações › Envio e etiquetas antes de gerar etiquetas.");
  return decryptSecret<T>((data as { secret_encrypted: string }).secret_encrypted);
}

export async function findShipment(admin: SupabaseClient, organizationId: string, shipmentId: string): Promise<ShipmentRow> {
  const { data, error } = await admin
    .from("order_shipments")
    .select("id, order_id, carrier, source, status, tracking_code, provider_ref")
    .eq("organization_id", organizationId)
    .eq("id", shipmentId)
    .maybeSingle();
  if (error) fail("Erro ao ler order_shipments", error);
  if (!data) throw new ShippingError("Envio não encontrado.", 404);
  return data as ShipmentRow;
}

export async function hasActiveShipment(admin: SupabaseClient, organizationId: string, orderId: string): Promise<boolean> {
  const { count, error } = await admin
    .from("order_shipments")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)
    .eq("order_id", orderId)
    .eq("status", "active");
  if (error) fail("Erro ao conferir order_shipments", error);
  return (count ?? 0) > 0;
}

export async function insertShipment(admin: SupabaseClient, values: Record<string, unknown>): Promise<{ id: string }> {
  const { data, error } = await admin.from("order_shipments").insert(values).select("id").single();
  if (error) fail("Erro ao criar order_shipments", error);
  return data as { id: string };
}

export async function updateShipment(admin: SupabaseClient, organizationId: string, shipmentId: string, values: Record<string, unknown>) {
  const { error } = await admin
    .from("order_shipments")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("organization_id", organizationId)
    .eq("id", shipmentId);
  if (error) fail("Erro ao atualizar order_shipments", error);
}
