import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { Pagination } from "@/components/ui/Pagination";
import { Can } from "@/features/permissions/components/Can";
import { QuotesList } from "@/features/quotes/components/QuotesList";
import { useQuotesQuery } from "@/features/quotes/hooks/quotes.queries";
import { QUOTE_STATUS_FILTERS } from "@/features/quotes/quotes.constants";

import type { QuoteStatus } from "@/features/quotes/quotes.types";

const PAGE_SIZE = 10;

export function Quotes() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<QuoteStatus | "all">("all");
  const query = useQuotesQuery({ page, pageSize: PAGE_SIZE, status });
  const data = query.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageTitle title="Orçamentos" description="Propostas para o cliente. Quando ele aprovar, transforme em pedido com um clique." />
        <Can permission="orders.create">
          <Link
            to="/quotes/new"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" />
            Novo orçamento
          </Link>
        </Can>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUOTE_STATUS_FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              setStatus(option.value);
              setPage(1);
            }}
            className={`h-9 rounded-full border px-4 text-sm ${status === option.value ? "border-gray-900 bg-gray-900 text-white" : "border-slate-200 bg-white text-slate-700"}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {query.isLoading && <div className="h-48 animate-pulse rounded-xl bg-white" />}
      {query.isError && <ErrorPanel title="Não foi possível carregar os orçamentos" error={query.error} onRetry={() => void query.refetch()} />}

      {data && data.quotes.length === 0 && (
        <EmptyState
          title={status === "all" ? "Nenhum orçamento ainda" : "Nenhum orçamento nesta situação"}
          description="Clique em &quot;Novo orçamento&quot;, escolha o cliente e os produtos e mande pelo WhatsApp ou imprima."
        />
      )}

      {data && data.quotes.length > 0 && (
        <>
          <QuotesList quotes={data.quotes} />
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalItems={data.total}
            pageSize={data.pageSize}
            isFetching={query.isFetching}
            itemLabel="orçamentos"
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
