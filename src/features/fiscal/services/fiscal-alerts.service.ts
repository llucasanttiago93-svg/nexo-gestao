import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { buildFiscalAlerts, type FiscalAlert } from "@/features/fiscal/fiscal.alerts.rules";
import { countFiscalDocumentsNeedingAttention } from "@/features/fiscal/repositories/fiscal-documents.repository";
import { getFiscalSettings } from "@/features/fiscal/services/fiscal-issuer.service";

const HOUR = 60 * 60 * 1000;

/** Avisos para o painel inicial (certificado e notas paradas). */
export async function getFiscalAlerts(): Promise<FiscalAlert[]> {
  const organizationId = await getCurrentOrganizationId();
  const [settings, counts] = await Promise.all([
    getFiscalSettings(),
    countFiscalDocumentsNeedingAttention(organizationId, new Date(Date.now() - HOUR).toISOString()),
  ]);
  return buildFiscalAlerts(settings, counts);
}
