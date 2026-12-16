import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useCreateOrderMutation, useSaveOpenOrderMutation } from "@/features/orders/hooks/orders.mutations";
import { useOrderCart } from "@/features/orders/hooks/useOrderCart";
import { buildCopiedCart, type OrderCopy } from "@/features/orders/orders.copy.rules";
import { getErrorMessage } from "@/utils/errors";
import {
  calculateOrderTotal,
  parseAmount,
} from "@/features/orders/services/order-cart.service";

import type { OrderCreateItem, OrderCreateProduct } from "@/features/orders/orders.types";

const EMPTY_COPY: OrderCopy = { customerId: "", items: [], discount: 0, shipping: 0, paymentMethod: null, notes: "" };

/** Pedido em aberto sendo editado: o formulário abre preenchido e salva no mesmo pedido. */
export interface OrderEditTarget {
  orderId: string;
  orderNumber: number;
  start: OrderCopy;
  salesChannel: string | null;
}

interface SubmitValues {
  customerId: string;
  items: OrderCreateItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  paymentMethod: string;
  notes: string;
  salesChannel: string;
}

/** Salvar: cria o pedido novo ou grava de novo o pedido em aberto. Depois abre a tela do pedido. */
function useOrderFormSubmit(edit: OrderEditTarget | undefined) {
  const navigate = useNavigate();
  const create = useCreateOrderMutation();
  const save = useSaveOpenOrderMutation();
  const mutation = edit ? save : create;

  async function submit(values: SubmitValues) {
    try {
      const orderId = edit
        ? (await save.mutateAsync({
          orderId: edit.orderId, customerId: values.customerId, items: values.items.map(({ productId, quantity, unitPrice, discount }) => ({ productId, quantity, unitPrice, discount: discount ?? 0 })),
          subtotal: values.subtotal, discount: values.discount, shipping: values.shipping, notes: values.notes.trim() || null,
          salesChannel: values.salesChannel || null, paymentMethod: values.paymentMethod || null,
        })).orderId
        : await create.mutateAsync({ ...values, paymentMethod: values.paymentMethod || null });
      navigate(`/orders/${orderId}`);
    } catch {
      // O erro é exibido no resumo do pedido.
    }
  }

  return { submit, isPending: mutation.isPending, error: mutation.error };
}

/** De onde o formulário começa: pedido em edição, "Repetir pedido" ou vazio. */
function resolveStart(edit: OrderEditTarget | undefined, copy: OrderCopy | undefined) {
  const start = edit?.start ?? copy ?? EMPTY_COPY;
  return {
    start,
    prefill: Boolean(edit || copy),
    paymentMethod: start.paymentMethod ?? "pix",
    salesChannel: edit ? edit.salesChannel ?? "" : "store",
  };
}

/** Estado completo da tela de novo pedido (ou de editar um pedido em aberto): cliente, carrinho, valores e envio. */
export function useOrderCreateForm(products: OrderCreateProduct[], edit?: OrderEditTarget) {
  const copy = (useLocation().state as { copy?: OrderCopy } | null)?.copy;
  const initial = resolveStart(edit, copy);
  const { start } = initial;
  const [prefilled] = useState(() => (initial.prefill ? buildCopiedCart(start, products, Boolean(edit)) : null));
  const cart = useOrderCart(products, prefilled?.items);
  const sending = useOrderFormSubmit(edit);

  const [customerId, setCustomerId] = useState(start.customerId);
  const [discount, setDiscount] = useState(start.discount);
  const [shipping, setShipping] = useState(start.shipping);
  const [paymentMethod, setPaymentMethod] = useState(initial.paymentMethod);
  const [notes, setNotes] = useState(start.notes);
  const [salesChannel, setSalesChannel] = useState(initial.salesChannel);

  const canSubmit = Boolean(customerId) && cart.items.length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    void sending.submit({ customerId, items: cart.items, subtotal: cart.subtotal, discount, shipping, paymentMethod, notes, salesChannel });
  }

  return {
    /** Avisos do "Repetir pedido" ou da edição (produto sem estoque, quantidade reduzida). */
    copyWarnings: prefilled?.warnings ?? [],
    isCopy: Boolean(copy) && !edit,
    editingNumber: edit ? edit.orderNumber : null,
    cart,
    customerId, setCustomerId, paymentMethod, setPaymentMethod, notes, setNotes, salesChannel, setSalesChannel,
    discount,
    setDiscount: (value: string) => setDiscount(parseAmount(value)),
    shipping,
    setShipping: (value: string) => setShipping(parseAmount(value)),
    /** Frete escolhido no "Calcular frete". */
    chooseShipping: setShipping,
    total: calculateOrderTotal(cart.subtotal, discount, shipping),
    canSubmit,
    isSubmitting: sending.isPending,
    errorMessage: sending.error ? getErrorMessage(sending.error, "Não foi possível salvar o pedido.") : null,
    handleSubmit,
  };
}
