import { CalendarCheck, Settings } from "lucide-react";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { Pagination } from "@/components/ui/Pagination";
import { InvoiceList } from "@/features/fiscal/components/invoice-list/InvoiceList";
import { InvoicesToolbar } from "@/features/fiscal/components/invoice-list/InvoicesToolbar";
import { useInvoicesList } from "@/features/fiscal/hooks/useInvoicesList";
import { Can } from "@/features/permissions/components/Can";

export function Invoices() {
  const list = useInvoicesList();
  const { data, isLoading, isFetching, isError, error, refetch } = list.query;

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageTitle
          title="Notas fiscais"
          description="As notas emitidas pelo Nexo e as antigas do Bling. Para emitir, abra o pedido."
        />

        <div className="flex flex-wrap gap-2">
          <Link
            to="/invoices/closing"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50"
          >
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            Fechamento do mês
          </Link>
          <Can permission="invoices.edit">
          <Link
            to="/invoices/settings"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Configurar nota fiscal
          </Link>
          </Can>
        </div>
      </section>

      <InvoicesToolbar list={list} />

      {isLoading && <div className="h-64 animate-pulse rounded-xl bg-white" />}

      {isError && <ErrorPanel title="Não foi possível carregar as notas fiscais" error={error} onRetry={() => void refetch()} />}

      {data && data.documents.length === 0 && (
        <EmptyState
          title={list.isFiltered || list.period ? "Nenhuma nota com esses filtros" : "Nenhuma nota por aqui"}
          description={list.isFiltered || list.period ? "Mude a data da nota, a situação ou a busca." : "Configure a nota fiscal e depois abra um pedido para emitir a primeira nota."}
        />
      )}

      {data && data.documents.length > 0 && (
        <>
          <InvoiceList documents={data.documents} />
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalItems={data.total}
            pageSize={data.pageSize}
            isFetching={isFetching}
            itemLabel="notas"
            onPageChange={list.setPage}
          />
        </>
      )}
    </div>
  );
}
