import { countOpenSessionsBefore, findDueInstallments } from "@/features/dashboard/repositories/dashboard-alerts.repository";
import { summarizeDue, type DueSummary } from "@/features/dashboard/dashboard.alerts.rules";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getLocalToday } from "@/utils/date-range";

export interface DashboardAlertsData {
  payables: DueSummary | null;
  receivables: DueSummary | null;
  staleSessions: number;
}

/**
 * O que precisa de atenção hoje. Cada aviso é buscado à parte: se um falhar
 * (ex.: sem permissão no financeiro), os outros continuam aparecendo.
 */
export async function getDashboardAlerts(): Promise<DashboardAlertsData> {
  const organizationId = await getCurrentOrganizationId();
  const today = getLocalToday();
  const startOfToday = new Date(`${today}T00:00:00`).toISOString();

  const [payables, receivables, sessions] = await Promise.allSettled([
    findDueInstallments("accounts_payable_installments", organizationId, today),
    findDueInstallments("accounts_receivable_installments", organizationId, today),
    countOpenSessionsBefore(organizationId, startOfToday),
  ]);

  return {
    payables: payables.status === "fulfilled" ? summarizeDue(payables.value, today) : null,
    receivables: receivables.status === "fulfilled" ? summarizeDue(receivables.value, today) : null,
    staleSessions: sessions.status === "fulfilled" ? sessions.value : 0,
  };
}
