import { Link, useNavigate, useParams } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { OrderCreateForm } from "@/features/orders/components/order-create/OrderCreateForm";
import { useOrderEditData } from "@/features/orders/hooks/useOrderEditData";

export function OrderEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { isLoading, error, retry, prepared, orderNumber } = useOrderEditData(id);
  const backToOrder = () => navigate(`/orders/${id}`);

  if (isLoading) return <div className="h-[520px] animate-pulse rounded-xl bg-slate-100" />;

  if (error || !prepared) {
    return (
      <div className="space-y-3">
        <ErrorPanel title="Não foi possível abrir o pedido para editar" error={error ?? new Error("O pedido não foi encontrado.")} onRetry={retry} />
        <Link to="/orders" className="text-sm font-medium text-[var(--color-primary)]">Voltar para pedidos</Link>
      </div>
    );
  }

  if (!prepared.editable) {
    return (
      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h1 className="text-lg font-semibold text-amber-900">O pedido #{orderNumber} não pode mais ser mudado</h1>
        <p className="text-sm text-amber-800">Só dá para editar pedido em aberto que ainda não recebeu nenhum pagamento.</p>
        <button type="button" onClick={backToOrder} className="text-sm font-medium text-amber-900 underline">Voltar para o pedido</button>
      </div>
    );
  }

  return <OrderCreateForm data={prepared.data} edit={prepared.edit} onCancel={backToOrder} />;
}
