import { CalendarClock, CheckCircle2, CircleAlert } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { getTrialDaysLeft } from "@/features/subscription/subscription.rules";

import type { SubscriptionAccess } from "@/features/subscription/subscription.types";

const STATUS_LABELS: Record<string, string> = {
  trialing: "Teste grátis",
  active: "Ativa",
  past_due: "Pagamento atrasado",
  canceled: "Cancelada",
};

export function CurrentPlanCard({ access }: { access: SubscriptionAccess }) {
  const { formatDate } = useSettings();
  const subscription = access.subscription;
  const trialDaysLeft = getTrialDaysLeft(subscription);

  if (!access.controlled) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
        O controle de planos ainda não foi ativado no banco de dados. Tudo está liberado.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Seu plano</p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-bold text-slate-900">{subscription?.planName ?? "Sem plano"}</h2>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
            access.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
          }`}
        >
          {access.isActive ? <CheckCircle2 className="h-3.5 w-3.5" /> : <CircleAlert className="h-3.5 w-3.5" />}
          {access.isActive ? STATUS_LABELS[subscription?.status ?? ""] ?? "Ativa" : "Inativa"}
        </span>
      </div>

      {trialDaysLeft !== null && (
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-slate-600">
          <CalendarClock className="h-4 w-4" />
          {trialDaysLeft > 0 ? `Faltam ${trialDaysLeft} dia(s) de teste grátis.` : "O teste grátis terminou."}
        </p>
      )}

      {subscription?.currentPeriodEndsAt && (
        <p className="mt-3 text-sm text-slate-600">Válido até {formatDate(subscription.currentPeriodEndsAt)}.</p>
      )}

      {!access.isActive && (
        <p className="mt-3 text-sm text-red-700">
          Sua assinatura não está ativa. Escolha um plano abaixo para continuar usando o sistema.
        </p>
      )}
    </div>
  );
}
