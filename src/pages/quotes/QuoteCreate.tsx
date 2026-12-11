import { useNavigate } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { useOrderCreateDataQuery } from "@/features/orders/hooks/orders.queries";
import { QuoteCreateForm } from "@/features/quotes/components/quote-create/QuoteCreateForm";

export function QuoteCreate() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useOrderCreateDataQuery();
  const goBack = () => navigate("/quotes");

  if (isLoading) return <div className="h-[520px] animate-pulse rounded-xl bg-slate-100" />;

  if (isError || !data) {
    return <ErrorPanel title="Não foi possível carregar clientes e produtos" error={error} onRetry={() => void refetch()} showHomeLink />;
  }

  return <QuoteCreateForm data={data} onCancel={goBack} />;
}
