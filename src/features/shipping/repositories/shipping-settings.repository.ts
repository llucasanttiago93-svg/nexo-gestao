import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { mapSettings, SETTINGS_SELECT, type ShippingSettingsRow } from "@/features/shipping/repositories/shipment.mapper";

import type { ShippingPreferencesInput } from "@/features/shipping/shipping.inputs";
import type { ShippingSettings } from "@/features/shipping/shipping.types";

export async function findShippingSettings(organizationId: string): Promise<ShippingSettings> {
  const { data, error } = await supabase
    .from("shipping_settings")
    .select(SETTINGS_SELECT)
    .eq("organization_id", organizationId)
    .maybeSingle();
  throwIfError(error, "Não foi possível carregar a configuração de envio");
  return mapSettings(data as ShippingSettingsRow | null);
}

/** Serviços e caixa padrão (os dados do contrato só a Edge Function grava). */
export async function saveShippingPreferences(organizationId: string, input: ShippingPreferencesInput): Promise<void> {
  const { error } = await supabase.from("shipping_settings").upsert(
    {
      organization_id: organizationId,
      correios_services: input.services.map((service) => ({ code: service.code.trim(), name: service.name.trim() })),
      default_weight_kg: input.defaultPackage.weightKg,
      default_width_cm: input.defaultPackage.widthCm,
      default_height_cm: input.defaultPackage.heightCm,
      default_length_cm: input.defaultPackage.lengthCm,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "organization_id" },
  );
  throwIfError(error, "Não foi possível salvar a configuração de envio");
}
