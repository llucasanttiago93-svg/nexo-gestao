import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { useCreateOrderMutation } from "@/features/orders/hooks/orders.mutations";
import { useOrderCart } from "@/features/orders/hooks/useOrderCart";
import { getErrorMessage } from "@/utils/errors";
import {
  calculateOrderTotal,
  parseAmount,
} from "@/features/orders/services/order-cart.service";

import type { OrderCreateProduct } from "@/features/orders/orders.types";

/** Estado completo da tela de novo pedido: cliente, carrinho, valores e envio. */
export function useOrderCreateForm(products: OrderCreateProduct[]) {
  const navigate = useNavigate();
  const mutation = useCreateOrderMutation();
  const cart = useOrderCart(products);

  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [notes, setNotes] = useState("");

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
      });

      navigate(`/orders/${orderId}`);
    } catch {
      // O erro é exibido no resumo do pedido.
    }
  }

  return {
    cart,
    customerId,
    setCustomerId,
    paymentMethod,
    setPaymentMethod,
    notes,
    setNotes,
    discount,
    setDiscount: (value: string) => setDiscount(parseAmount(value)),
    shipping,
    setShipping: (value: string) => setShipping(parseAmount(value)),
    total: calculateOrderTotal(cart.subtotal, discount, shipping),
    canSubmit,
    isSubmitting: mutation.isPending,
    errorMessage: mutation.error ? getErrorMessage(mutation.error, "Não foi possível salvar o pedido.") : null,
    handleSubmit,
  };
}
