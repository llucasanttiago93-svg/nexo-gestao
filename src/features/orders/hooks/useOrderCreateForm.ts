import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useCreateOrderMutation } from "@/features/orders/hooks/orders.mutations";
import { useOrderCart } from "@/features/orders/hooks/useOrderCart";
import { buildCopiedCart, type OrderCopy } from "@/features/orders/orders.copy.rules";
import { getErrorMessage } from "@/utils/errors";
import {
  calculateOrderTotal,
  parseAmount,
} from "@/features/orders/services/order-cart.service";

import type { OrderCreateProduct } from "@/features/orders/orders.types";

const EMPTY_COPY: OrderCopy = { customerId: "", items: [], discount: 0, shipping: 0, paymentMethod: null, notes: "" };

/** Estado completo da tela de novo pedido: cliente, carrinho, valores e envio. */
export function useOrderCreateForm(products: OrderCreateProduct[]) {
  const navigate = useNavigate();
  const copy = (useLocation().state as { copy?: OrderCopy } | null)?.copy;
  const [copied] = useState(() => (copy ? buildCopiedCart(copy, products) : null));
  const mutation = useCreateOrderMutation();
  const cart = useOrderCart(products, copied?.items);

  const start = copy ?? EMPTY_COPY;
  const [customerId, setCustomerId] = useState(start.customerId);
  const [discount, setDiscount] = useState(start.discount);
  const [shipping, setShipping] = useState(start.shipping);
  const [paymentMethod, setPaymentMethod] = useState(start.paymentMethod ?? "pix");
  const [notes, setNotes] = useState(start.notes);
  const [salesChannel, setSalesChannel] = useState("store");

  const canSubmit = Boolean(customerId) && cart.items.length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) return;

    try {
      const orderId = await mutation.mutateAsync({
        customerId,
        items: cart.items,
        discount,
        shipping,
        paymentMethod: paymentMethod || null,
        notes,
        salesChannel,
      });

      navigate(`/orders/${orderId}`);
    } catch {
      // O erro é exibido no resumo do pedido.
    }
  }

  return {
    /** Avisos do "Repetir pedido" (produto sem estoque, quantidade reduzida). */
    copyWarnings: copied?.warnings ?? [],
    isCopy: Boolean(copy),
    cart,
    customerId,
    setCustomerId,
    paymentMethod,
    setPaymentMethod,
    notes,
    setNotes,
    salesChannel,
    setSalesChannel,
    discount,
    setDiscount: (value: string) => setDiscount(parseAmount(value)),
    shipping,
    setShipping: (value: string) => setShipping(parseAmount(value)),
    /** Frete escolhido no "Calcular frete". */
    chooseShipping: setShipping,
    total: calculateOrderTotal(cart.subtotal, discount, shipping),
    canSubmit,
    isSubmitting: mutation.isPending,
    errorMessage: mutation.error ? getErrorMessage(mutation.error, "Não foi possível salvar o pedido.") : null,
    handleSubmit,
  };
}
