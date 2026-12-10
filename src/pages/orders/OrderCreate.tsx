import { useNavigate } from "react-router-dom";

import { OrderCreateForm } from "@/features/orders/components/order-create/OrderCreateForm";
import { useOrderCreateDataQuery } from "@/features/orders/hooks/orders.queries";
import { getErrorMessage } from "@/utils/errors";

export function OrderCreate() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useOrderCreateDataQuery();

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
      <div className="rounded-xl border border-red-100 bg-red-50 p-6">
        <h2 className="text-base font-semibold text-red-800">
          Não foi possível carregar os dados
        </h2>

        <p className="mt-2 text-sm text-red-700">
          {getErrorMessage(error, "Ocorreu um erro ao carregar clientes e produtos.")}
        </p>

        <button
          type="button"
          onClick={goBack}
          className="mt-5 inline-flex h-10 items-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-white transition hover:opacity-90"
        >
          Voltar para pedidos
        </button>
      </div>
    );
  }

  return <OrderCreateForm data={data} onCancel={goBack} />;
}
