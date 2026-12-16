import { useState } from "react";

import { calculateOrderTotal } from "@/features/orders/services/order-cart.service";
import { useFinishPosSaleMutation } from "@/features/pos/hooks/pos.mutations";
import { usePosInstallments } from "@/features/pos/hooks/usePosInstallments";
import { hasMethod } from "@/features/pos/pos.installments.rules";
import { resolveDiscount } from "@/features/pos/pos.rules";
import { parseBrazilianDecimal } from "@/utils/decimal";
import { getErrorMessage } from "@/utils/errors";

import type { DiscountMode } from "@/features/pos/hooks/useLinePricing";
import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosSaleDetails } from "@/features/pos/hooks/usePosSaleDetails";
import type { SaleInstallment } from "@/features/pos/pos.installments.rules";
import type { FinishStatus } from "@/features/pos/pos.status.rules";
import type { PosSaleResult } from "@/features/pos/pos.types";

interface CheckoutCart {
  items: OrderCreateItem[];
  subtotal: number;
  clear: () => void;
}

/** Venda concluída: o que o recibo precisa. */
export interface CompletedSale extends PosSaleResult {
  items: OrderCreateItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  payments: SaleInstallment[];
  change: number;
  customerName: string | null;
  /** Vencimento do fiado, se teve. */
  dueDate: string | null;
}

/** Desconto da venda, digitado em R$ ou %. */
function useDiscount(subtotal: number) {
  const [discountText, setDiscountText] = useState("");
  const [discountMode, setDiscountMode] = useState<DiscountMode>("value");
  const discount = resolveDiscount(subtotal, parseBrazilianDecimal(discountText) || 0, discountMode);
  return {
    discountText, setDiscountText, discountMode, discount,
    toggleDiscountMode: () => setDiscountMode((mode) => (mode === "value" ? "percent" : "value")),
    resetDiscount: () => { setDiscountText(""); setDiscountMode("value"); },
  };
}

/** Aba Pagamento: desconto, frete, parcelas, dinheiro recebido e troco, e a finalização da venda. */
export function usePosCheckout(cart: CheckoutCart, sessionId: string | null, details: PosSaleDetails) {
  const mutation = useFinishPosSaleMutation();
  const { resetDiscount, ...discountState } = useDiscount(cart.subtotal);
  const { discount } = discountState;
  const shipping = details.shipping.value;
  const total = calculateOrderTotal(cart.subtotal, discount, shipping);
  const installments = usePosInstallments(total);
  const [lastSale, setLastSale] = useState<CompletedSale | null>(null);

  function reset() {
    cart.clear();
    installments.reset();
    resetDiscount();
    details.reset();
    mutation.reset();
  }

  async function finish(customerName: string | null, status: FinishStatus) {
    if (!sessionId) return;
    const payments = installments.installments;
    const sale = await mutation.mutateAsync({
      sessionId,
      orderId: details.editing?.orderId ?? null,
      salesChannel: null,
      status,
      items: cart.items.map(({ productId, quantity, unitPrice, discount: itemDiscount }) => ({ productId, quantity, unitPrice, discount: itemDiscount ?? 0 })),
      payments,
      customerId: details.customerId || null,
      discount,
      shipping,
      shippingDetails: details.shipping.details,
      notes: details.notes.trim() || null,
      subtotal: cart.subtotal,
      total,
      today: installments.today,
      receivedCash: installments.receivedCash,
    });
    const done = payments.filter(hasMethod);
    const dueDate = done.find((payment) => payment.method === "on_account")?.dueDate ?? null;
    setLastSale({ ...sale, items: cart.items, subtotal: cart.subtotal, discount, shipping, payments: done, change: installments.change, customerName, dueDate });
    reset();
  }

  return {
    ...details,
    ...discountState,
    installments,
    shippingValue: shipping,
    total,
    /** true = venda finalizada; o erro aparece em `error`. */
    finish: (customerName: string | null, status: FinishStatus) => finish(customerName, status).then(() => true, () => false),
    isFinishing: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível finalizar a venda.") : null,
    clearError: () => mutation.reset(),
    lastSale,
    dismissLastSale: () => setLastSale(null),
    cancelSale: reset,
  };
}

export type PosCheckout = ReturnType<typeof usePosCheckout>;
