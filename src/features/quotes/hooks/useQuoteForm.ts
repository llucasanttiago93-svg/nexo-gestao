import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { useOrderCart } from "@/features/orders/hooks/useOrderCart";
import { calculateOrderTotal, parseAmount } from "@/features/orders/services/order-cart.service";
import { useCreateQuoteMutation } from "@/features/quotes/hooks/quotes.mutations";
import { getDefaultValidUntil } from "@/features/quotes/quotes.rules";
import { getErrorMessage } from "@/utils/errors";

import type { OrderCreateProduct } from "@/features/orders/orders.types";

/** Tela de novo orçamento: cliente, produtos, valores, validade e envio. */
export function useQuoteForm(products: OrderCreateProduct[]) {
  const navigate = useNavigate();
  const mutation = useCreateQuoteMutation();
  const cart = useOrderCart(products);

  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("pix");
  const [notes, setNotes] = useState("");
  const [validUntil, setValidUntil] = useState(() => getDefaultValidUntil());

  const canSubmit = Boolean(customerId) && cart.items.length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    const input = {
      customerId,
      items: cart.items.map(({ productId, quantity }) => ({ productId, quantity })),
      discount,
      shipping,
      paymentMethod: paymentMethod || null,
      notes,
      validUntil: validUntil || null,
    };
    mutation
      .mutateAsync({ input, subtotal: cart.subtotal })
      .then((quoteId) => navigate(`/quotes/${quoteId}`))
      .catch(() => undefined);
  }

  return {
    cart,
    customerId,
    setCustomerId,
    paymentMethod,
    setPaymentMethod,
    notes,
    setNotes,
    validUntil,
    setValidUntil,
    discount,
    setDiscount: (value: string) => setDiscount(parseAmount(value)),
    shipping,
    setShipping: (value: string) => setShipping(parseAmount(value)),
    total: calculateOrderTotal(cart.subtotal, discount, shipping),
    canSubmit,
    isSubmitting: mutation.isPending,
    errorMessage: mutation.error ? getErrorMessage(mutation.error, "Não foi possível salvar o orçamento.") : null,
    handleSubmit,
  };
}
