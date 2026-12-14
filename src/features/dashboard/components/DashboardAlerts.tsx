import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Link } from "react-router-dom";

import { buildDashboardAlerts, type DashboardAlert } from "@/features/dashboard/dashboard.alerts.rules";
import { useDashboardAlertsQuery } from "@/features/dashboard/hooks/dashboard.queries";
import { useSettings } from "@/features/settings/hooks/useSettings";

const TONES: Record<DashboardAlert["tone"], { box: string; icon: typeof Info }> = {
  danger: { box: "border-red-200 bg-red-50 text-red-900", icon: AlertCircle },
  warning: { box: "border-amber-200 bg-amber-50 text-amber-900", icon: AlertTriangle },
  info: { box: "border-blue-200 bg-blue-50 text-blue-900", icon: Info },
};

/** "Precisa da sua atenção": contas vencendo, clientes atrasados e caixa esquecido aberto. */
export function DashboardAlerts() {
  const { formatCurrency } = useSettings();
  const { data } = useDashboardAlertsQuery();
  if (!data) return null;

  const alerts = buildDashboardAlerts({ ...data, formatCurrency });

  // Sem acesso ao financeiro não dá para dizer que está "tudo em dia".
  if (alerts.length === 0 && (!data.payables || !data.receivables)) return null;
  if (alerts.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        Tudo em dia: nenhuma conta atrasada ou vencendo hoje.
      </p>
    );
  }

  return (
    <section aria-label="Precisa da sua atenção" className="space-y-2">
      <h2 className="text-sm font-semibold text-slate-700">Precisa da sua atenção</h2>
      <div className="grid gap-2 md:grid-cols-2">
        {alerts.map((alert) => {
          const tone = TONES[alert.tone];
          const Icon = tone.icon;
          return (
            <div key={alert.id} className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${tone.box}`}>
              <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{alert.title}</p>
                <p className="mt-0.5">{alert.text}</p>
                <Link to={alert.link} className="mt-1 inline-block font-medium underline underline-offset-2">
                  {alert.linkLabel}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
