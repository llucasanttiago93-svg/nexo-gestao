import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { QuoteActions } from "@/features/quotes/components/quote-details/QuoteActions";
import { QuoteDetailsView } from "@/features/quotes/components/quote-details/QuoteDetailsView";
import { useQuoteQuery } from "@/features/quotes/hooks/quotes.queries";

export function QuoteDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: quote, isLoading, isError, error, refetch } = useQuoteQuery(id);

  if (isLoading) return <div className="h-96 animate-pulse rounded-xl bg-white" />;

  if (isError || !quote) {
    return <ErrorPanel title="Não foi possível abrir o orçamento" error={error} onRetry={() => void refetch()} showHomeLink />;
  }

  return (
    <div className="space-y-5">
      <Link to="/quotes" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)] print:hidden">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Orçamentos
      </Link>
      <QuoteActions quote={quote} />
      <QuoteDetailsView quote={quote} />
    </div>
  );
}
