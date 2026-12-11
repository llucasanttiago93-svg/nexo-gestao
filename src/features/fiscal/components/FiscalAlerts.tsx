import { AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

import { useFiscalAlertsQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

const TONES = {
  danger: "border-red-200 bg-red-50 text-red-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
};

/** Avisos da nota fiscal no painel inicial. Não mostra nada quando está tudo certo. */
export function FiscalAlerts() {
  const { can } = usePermissions();
  const { canAccess } = useModuleAccess();
  const { data: alerts = [] } = useFiscalAlertsQuery(canAccess("invoices") && can("invoices.view"));

  if (alerts.length === 0) return null;

  return (
    <section className="space-y-2" aria-label="Avisos da nota fiscal">
      {alerts.map((alert) => (
        <div key={alert.id} className={`flex flex-col gap-2 rounded-xl border p-3 text-sm sm:flex-row sm:items-center sm:justify-between ${TONES[alert.tone]}`}>
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {alert.text}
          </p>
          <Link to={alert.link} className="shrink-0 font-semibold underline">
            {alert.action}
          </Link>
        </div>
      ))}
    </section>
  );
}
