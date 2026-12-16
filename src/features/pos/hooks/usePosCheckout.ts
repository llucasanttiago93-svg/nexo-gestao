import { useState } from "react";

import { calculateOrderTotal } from "@/features/orders/services/order-cart.service";
import { useFinishPosSaleMutation } from "@/features/pos/hooks/pos.mutations";
import { hasOnAccount, resolveDiscount, resolvePaymentRows, settlePayments } from "@/features/pos/pos.rules";
import { parseBrazilianDecimal } from "@/utils/decimal";
import { getErrorMessage } from "@/utils/errors";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosSaleDetails } from "@/features/pos/hooks/usePosSaleDetails";
import type { PosPaymentMethod, PosSaleResult } from "@/features/pos/pos.types";

interface CheckoutCart {
  items: OrderCreateItem[];
  subtotal: number;
  clear: () => void;
}

/** Linha de pagamento na tela: forma + valor digitado (vazio = o que falta). */
export interface PaymentRowState {
  id: number;
  method: PosPaymentMethod;
  amountText: string;
}

const toAmount = (text: string) => (text.trim() === "" ? null : parseBrazilianDecimal(text) || 0);

/** Venda concluída: o que o recibo precisa. */
export interface CompletedSale extends PosSaleResult {
  items: OrderCreateItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  payments: { method: PosPaymentMethod; amount: number }[];
  change: number;
  customerName: string | null;
  /** Vencimento do fiado, se teve. */
  dueDate: string | null;
}

const FIRST_ROW: PaymentRowState[] = [{ id: 1, method: "cash", amountText: "" }];

/** Linhas de pagamento: uma forma só ou o pagamento dividido. Escolher uma forma passa para os campos dela. */
function usePaymentRows(details: PosSaleDetails) {
  const [rows, setRows] = useState<PaymentRowState[]>(FIRST_ROW);
  const updateRow = (id: number, patch: Partial<PaymentRowState>) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  return {
    rows,
    resetRows: () => setRows(FIRST_ROW),
    updateRow,
    /** Clicar numa forma (ou Alt+1..6) escolhe e mostra só os campos dela. */
    setMethod: (method: PosPaymentMethod) => {
      setRows((current) => [{ ...current[0], method, amountText: "" }]);
      details.setMethodChosen(true);
      details.setPaymentStep("method");
    },
    /** Volta para a lista de formas de pagamento (uma forma só de novo). */
    changeMethod: () => {
      setRows(FIRST_ROW);
      details.setMethodChosen(false);
    },
    addRow: () => {
      setRows((current) => [...current, { id: Date.now(), method: current.some((row) => row.method === "cash") ? "pix" : "cash", amountText: "" }]);
      details.setMethodChosen(true);
    },
    removeRow: (id: number) => setRows((current) => (current.length > 1 ? current.filter((row) => row.id !== id) : current)),
  };
}

/** Desconto digitado em R$ ou %. */
function useDiscount(subtotal: number) {
  const [discountText, setDiscountText] = useState("");
  const [discountMode, setDiscountMode] = useState<"value" | "percent">("value");
  const discount = resolveDiscount(subtotal, parseBrazilianDecimal(discountText) || 0, discountMode);
  return { discountText, setDiscountText, discountMode, setDiscountMode, discount };
}

/** Pagamento (uma ou várias formas), desconto, totais e a finalização da venda. */
export function usePosCheckout(cart: CheckoutCart, sessionId: string | null, details: PosSaleDetails) {
  const mutation = useFinishPosSaleMutation();
  const { resetRows, ...payment } = usePaymentRows(details);
  const { rows } = payment;
  const discountState = useDiscount(cart.subtotal);
  const [lastSale, setLastSale] = useState<CompletedSale | null>(null);

  const { discount } = discountState;
  const shipping = Math.max(parseBrazilianDecimal(details.shippingText) || 0, 0);
  const total = calculateOrderTotal(cart.subtotal, discount, shipping);
  const entries = resolvePaymentRows(total, rows.map((row) => ({ method: row.method, amount: toAmount(row.amountText) })));
  const settlement = settlePayments(total, entries);
  const onAccount = hasOnAccount(entries);

  function reset() {
    cart.clear();
    resetRows();
    discountState.setDiscountText("");
    discountState.setDiscountMode("value");
    details.reset();
    mutation.reset();
  }

  async function finish(customerName: string | null) {
    if (!sessionId) return;
    const dueDate = onAccount ? details.dueDate : null;
    const sale = await mutation.mutateAsync({
      sessionId,
      orderId: details.editing?.orderId ?? null,
      salesChannel: details.salesChannel || null,
      items: cart.items.map(({ productId, quantity }) => ({ productId, quantity })),
      entries,
      customerId: details.customerId || null,
      discount,
      shipping,
      notes: details.notes.trim() || null,
      dueDate,
      subtotal: cart.subtotal,
      total,
    });
    setLastSale({ ...sale, items: cart.items, subtotal: cart.subtotal, discount, shipping, payments: settlement.payments, change: settlement.change, customerName, dueDate });
    reset();
  }

  return {
    ...payment,
    ...details,
    ...discountState,
    onAccount,
    shipping,
    total,
    remaining: settlement.remaining,
    change: settlement.change,
    /** true = venda finalizada; o erro aparece em `error`. */
    finish: (customerName: string | null) => finish(customerName).then(() => true, () => false),
    isFinishing: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível finalizar a venda.") : null,
    clearError: () => mutation.reset(),
    lastSale,
    dismissLastSale: () => setLastSale(null),
    cancelSale: reset,
  };
}

export type PosCheckout = ReturnType<typeof usePosCheckout>;
