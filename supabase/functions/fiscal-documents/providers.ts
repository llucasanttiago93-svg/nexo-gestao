import type { SupabaseClient } from "@supabase/supabase-js";

import { createDadosJahProvider } from "./dadosjah/dadosjah.provider.ts";
import { createDotcompanyProvider } from "./dotcompany/dotcompany.provider.ts";
import { findSecret } from "./fiscal.repository.ts";

import type { DadosJahSecret, DotcompanySecret, FiscalProvider, ProviderName } from "./provider.types.ts";

export function createProvider(name: ProviderName, secret: unknown): FiscalProvider {
  return name === "dotcompany"
    ? createDotcompanyProvider(secret as DotcompanySecret)
    : createDadosJahProvider(secret as DadosJahSecret);
}

export async function loadProvider(admin: SupabaseClient, organizationId: string, name: ProviderName): Promise<FiscalProvider> {
  return createProvider(name, await findSecret(admin, organizationId, name));
}
