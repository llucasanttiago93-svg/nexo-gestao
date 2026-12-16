import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { useNavigate } from "react-router-dom";

import { OrderCreateForm } from "@/features/orders/components/order-create/OrderCreateForm";
import { useOrderCreateDataQuery } from "@/features/orders/hooks/orders.queries";
import { PosStaleSessionGuard } from "@/features/pos/components/session/PosStaleSessionGuard";

export function OrderCreate() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useOrderCreateDataQuery();

  const goBack = () => navigate("/orders");

  if (isLoading) {
    return (
      <div className="space-y-5 sm:space-y-6">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-slate-200" />

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-[520px] animate-pulse rounded-xl bg-slate-100" />
          <div className="h-[360px] animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-3">
        <ErrorPanel title="Não foi possível carregar os dados" error={error ?? new Error("Ocorreu um erro ao carregar clientes e produtos.")} onRetry={() => void refetch()} />
        <button type="button" onClick={goBack} className="text-sm font-medium text-[var(--color-primary)]">
          Voltar para pedidos
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Caixa aberto desde outro dia: o mesmo aviso do PDV (fechar e abrir um novo, ou manter). */}
      <PosStaleSessionGuard />
      <OrderCreateForm data={data} onCancel={goBack} />
    </>
  );
}
