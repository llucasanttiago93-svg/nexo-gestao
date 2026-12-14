import { HandCoins, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { ReceiveCustomerPaymentModal } from "@/features/finance/components/credit/ReceiveCustomerPaymentModal";
import { Can } from "@/features/permissions/components/Can";
import { buildReminderMessage, type Debtor } from "@/features/finance/finance.debtors.rules";
import { useDebtorsQuery } from "@/features/finance/hooks/customer-balance.queries";
import { useCompanyProfileQuery } from "@/features/settings/hooks/settings.queries";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

function DebtorItem({ debtor, companyName }: { debtor: Debtor; companyName: string }) {
  const { formatCurrency, formatDate } = useSettings();
  const reminder = buildReminderMessage(debtor, companyName, { currency: formatCurrency, date: formatDate });
  const [receiving, setReceiving] = useState(false);

  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
      <span className="min-w-0 flex-1">
        {debtor.customerId
          ? <Link to={`/customers/${debtor.customerId}/edit`} className="block font-medium text-slate-900 hover:text-blue-700">{debtor.name}</Link>
          : <span className="block font-medium text-slate-900">{debtor.name}</span>}
        <span className="text-xs text-slate-500">
          {debtor.count} {debtor.count === 1 ? "parcela" : "parcelas"} ·{" "}
          {debtor.overdue > 0 ? `atrasado desde ${formatDate(debtor.oldestDueDate)}` : `vence em ${formatDate(debtor.oldestDueDate)}`}
        </span>
      </span>
      <span className="text-right">
        <span className="block font-semibold text-slate-900">{formatCurrency(debtor.open)}</span>
        {debtor.overdue > 0 && <span className="text-xs text-red-700">{formatCurrency(debtor.overdue)} vencido</span>}
      </span>
      {debtor.customerId && (
        <a href={buildWhatsAppUrl(debtor.phone, reminder)} target="_blank" rel="noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-3 font-medium text-green-800 hover:bg-green-100">
          <MessageCircle className="h-4 w-4" /> Lembrar
        </a>
      )}
      {debtor.customerId && (
        <Can permission="finance.pay">
          <button type="button" onClick={() => setReceiving(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 font-medium text-white hover:bg-slate-800">
            <HandCoins className="h-4 w-4" /> Receber
          </button>
        </Can>
      )}
      {receiving && debtor.customerId && (
        <ReceiveCustomerPaymentModal customerId={debtor.customerId} customerName={debtor.name} open={debtor.open} onClose={() => setReceiving(false)} />
      )}
    </li>
  );
}

/** Clientes que devem, com o valor atrasado em destaque e o lembrete pelo WhatsApp. */
export function DebtorsList() {
  const { formatCurrency } = useSettings();
  const companyName = useCompanyProfileQuery().data?.name ?? "";
  const query = useDebtorsQuery();

  if (query.isLoading) return <p className="text-sm text-slate-500">Carregando...</p>;
  if (query.isError) return <ErrorPanel title="Não foi possível carregar quem está devendo" error={query.error} onRetry={() => void query.refetch()} />;
  const debtors = query.data ?? [];
  if (debtors.length === 0) {
    return <EmptyState title="Ninguém está devendo" description="Quando você vender fiado ou parcelado, os clientes com valor em aberto aparecem aqui." />;
  }

  const total = debtors.reduce((sum, debtor) => sum + debtor.open, 0);
  const overdue = debtors.reduce((sum, debtor) => sum + debtor.overdue, 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          A receber no total<strong className="block text-xl text-slate-900">{formatCurrency(total)}</strong>
        </p>
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Já vencido<strong className="block text-xl text-red-800">{formatCurrency(overdue)}</strong>
        </p>
      </div>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {debtors.map((debtor) => <DebtorItem key={debtor.customerId ?? "none"} debtor={debtor} companyName={companyName} />)}
      </ul>
      <p className="text-sm text-slate-500">
        Quando o cliente pagar, clique em <strong>Receber</strong>: o valor quita da parcela mais antiga para a mais nova,
        e se ele pagar a mais, a sobra fica de crédito para as próximas compras. Para uma parcela específica, use{" "}
        <Link to="/finance?tab=receivable" className="font-medium text-blue-700 underline">Financeiro › A receber</Link>.
      </p>
    </div>
  );
}
