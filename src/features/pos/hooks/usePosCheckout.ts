import { useState } from "react";

import { calculateOrderTotal } from "@/features/orders/services/order-cart.service";
import { useFinishPosSaleMutation } from "@/features/pos/hooks/pos.mutations";
import { calculateChange } from "@/features/pos/pos.rules";
import { parseBrazilianDecimal } from "@/utils/decimal";
import { getErrorMessage } from "@/utils/errors";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosPaymentMethod, PosSaleResult } from "@/features/pos/pos.types";

interface CheckoutCart {
  items: OrderCreateItem[];
  subtotal: number;
  clear: () => void;
}

/** Pagamento, cliente, desconto e a finalização da venda. */
export function usePosCheckout(cart: CheckoutCart) {
  const mutation = useFinishPosSaleMutation();
  const [paymentMethod, setPaymentMethod] = useState<PosPaymentMethod>("cash");
  const [customerId, setCustomerId] = useState("");
  const [discountText, setDiscountText] = useState("");
  const [receivedText, setReceivedText] = useState("");
  const [lastSale, setLastSale] = useState<PosSaleResult | null>(null);

  const discount = parseBrazilianDecimal(discountText) || 0;
  const received = parseBrazilianDecimal(receivedText) || 0;
  const total = calculateOrderTotal(cart.subtotal, discount, 0);
  const isCash = paymentMethod === "cash";

  async function finish() {
    const sale = await mutation.mutateAsync({
      items: cart.items.map(({ productId, quantity }) => ({ productId, quantity })),
      paymentMethod,
      customerId: customerId || null,
      discount,
      subtotal: cart.subtotal,
      total,
      received: isCash ? received : undefined,
    });

    setLastSale(sale);
    cart.clear();
    setDiscountText("");
    setReceivedText("");
    setCustomerId("");
  }

  return {
    paymentMethod,
    setPaymentMethod,
    customerId,
    setCustomerId,
    discountText,
    setDiscountText,
    receivedText,
    setReceivedText,
    total,
    isCash,
    change: isCash && received > 0 ? calculateChange(total, received) : null,
    finish: () => finish().catch(() => undefined),
    isFinishing: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível finalizar a venda.") : null,
    lastSale,
    dismissLastSale: () => setLastSale(null),
  };
}
