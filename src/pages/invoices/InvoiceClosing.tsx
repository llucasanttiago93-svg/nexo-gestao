import { ArrowLeft, Download } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import Input from "@/components/ui/Input";
import { PageTitle } from "@/components/ui/PageTitle";
import { InvoiceList } from "@/features/fiscal/components/invoice-list/InvoiceList";
import { MonthClosingSummary } from "@/features/fiscal/components/month-closing/MonthClosingSummary";
import { useMonthClosing } from "@/features/fiscal/hooks/useMonthClosing";

export function InvoiceClosing() {
  const closing = useMonthClosing();
  const { data, isLoading, isError, error, refetch } = closing.query;
  const total = data?.documents.length ?? 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <Link to="/invoices" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)]">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Notas fiscais
      </Link>

      <PageTitle
        title="Fechamento do mês"
        description="Resumo das notas de verdade do mês e um pacote (.zip) com os XMLs e uma planilha para mandar ao contador."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-56">
          <Input id="closing-month" type="month" label="Mês" value={closing.month} onChange={(event) => closing.setMonth(event.target.value)} />
        </div>
        <Button disabled={!total || closing.progress !== null} loading={closing.progress !== null} onClick={closing.download}>
          <Download className="h-4 w-4" aria-hidden="true" />
          {closing.progress !== null ? `Juntando ${closing.progress} de ${total}...` : "Baixar pacote do contador"}
        </Button>
      </div>

      {closing.message && (
        <p className={`text-sm ${closing.message.ok ? "text-green-700" : "text-amber-700"}`}>{closing.message.text}</p>
      )}

      {isLoading && <div className="h-40 animate-pulse rounded-xl bg-white" />}
      {isError && <ErrorPanel title="Não foi possível carregar as notas do mês" error={error} onRetry={() => void refetch()} />}

      {data && <MonthClosingSummary summary={data.summary} />}
      {data && total === 0 && (
        <EmptyState title="Nenhuma nota de verdade neste mês" description="Notas de teste não entram no fechamento. Escolha outro mês." />
      )}
      {data && total > 0 && <InvoiceList documents={data.documents} />}
    </div>
  );
}
