import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { addMarketplace, getMarketplaceProblem, removeMarketplace, type MarketplaceInput } from "@/features/fiscal/fiscal.marketplace.rules";
import { upsertFiscalMarketplaces } from "@/features/fiscal/repositories/fiscal-settings.repository";
import { getFiscalSettings } from "@/features/fiscal/services/fiscal-issuer.service";

export async function addFiscalMarketplace(input: MarketplaceInput): Promise<void> {
  const { marketplaces } = await getFiscalSettings();
  const problem = getMarketplaceProblem(input, marketplaces);
  if (problem) throw new Error(problem);

  await upsertFiscalMarketplaces(await getCurrentOrganizationId(), addMarketplace(marketplaces, input, crypto.randomUUID()));
}

export async function removeFiscalMarketplace(id: string): Promise<void> {
  const { marketplaces } = await getFiscalSettings();
  await upsertFiscalMarketplaces(await getCurrentOrganizationId(), removeMarketplace(marketplaces, id));
}
