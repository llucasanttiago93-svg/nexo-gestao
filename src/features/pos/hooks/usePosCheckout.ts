import { useState } from "react";

import { calculateOrderTotal } from "@/features/orders/services/order-cart.service";
import { useFinishPosSaleMutation } from "@/features/pos/hooks/pos.mutations";
import { resolveDiscount, resolvePaymentRows, settlePayments } from "@/features/pos/pos.rules";
import { parseBrazilianDecimal } from "@/utils/decimal";
import { getErrorMessage } from "@/utils/errors";

import type { OrderCreateItem } from "@/features/orders/orders.types";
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
  payments: { method: PosPaymentMethod; amount: number }[];
  change: number;
  customerName: string | null;
}

const FIRST_ROW: PaymentRowState[] = [{ id: 1, method: "cash", amountText: "" }];

/** Linhas de pagamento: uma forma só ou o pagamento dividido. */
function usePaymentRows() {
  const [rows, setRows] = useState<PaymentRowState[]>(FIRST_ROW);
  return {
    rows,
    setRows,
    updateRow: (id: number, patch: Partial<PaymentRowState>) =>
      setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row))),
    addRow: () =>
      setRows((current) => [...current, { id: Date.now(), method: current.some((row) => row.method === "cash") ? "pix" : "cash", amountText: "" }]),
    removeRow: (id: number) => setRows((current) => (current.length > 1 ? current.filter((row) => row.id !== id) : current)),
  };
}

/** Pagamento (uma ou várias formas), cliente, desconto e a finalização da venda. */
export function usePosCheckout(cart: CheckoutCart, sessionId: string | null) {
  const mutation = useFinishPosSaleMutation();
  const { rows, setRows, updateRow, addRow, removeRow } = usePaymentRows();
  const [customerId, setCustomerId] = useState("");
  const [discountText, setDiscountText] = useState("");
  const [discountMode, setDiscountMode] = useState<"value" | "percent">("value");
  const [notes, setNotes] = useState("");
  const [lastSale, setLastSale] = useState<CompletedSale | null>(null);

  const discount = resolveDiscount(cart.subtotal, parseBrazilianDecimal(discountText) || 0, discountMode);
  const total = calculateOrderTotal(cart.subtotal, discount, 0);
  const entries = resolvePaymentRows(total, rows.map((row) => ({ method: row.method, amount: toAmount(row.amountText) })));
  const settlement = settlePayments(total, entries);


  function reset() {
    cart.clear();
    setRows(FIRST_ROW);
    setDiscountText("");
    setNotes("");
    setCustomerId("");
  }

  async function finish(customerName: string | null) {
    if (!sessionId) return;
    const sale = await mutation.mutateAsync({
      sessionId,
      items: cart.items.map(({ productId, quantity }) => ({ productId, quantity })),
      entries,
      customerId: customerId || null,
      discount,
      notes: notes.trim() || null,
      subtotal: cart.subtotal,
      total,
    });
    setLastSale({ ...sale, items: cart.items, subtotal: cart.subtotal, discount, payments: settlement.payments, change: settlement.change, customerName });
    reset();
  }

  return {
    rows,
    setMethod: (method: PosPaymentMethod) => updateRow(rows[0].id, { method }),
    updateRow,
    addRow,
    removeRow,
    customerId,
    setCustomerId,
    discountText, setDiscountText, discountMode, setDiscountMode, discount,
    notes, setNotes,
    total,
    remaining: settlement.remaining,
    change: settlement.change,
    finish: (customerName: string | null) => finish(customerName).catch(() => undefined),
    isFinishing: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível finalizar a venda.") : null,
    clearError: () => mutation.reset(),
    lastSale,
    dismissLastSale: () => setLastSale(null),
    cancelSale: reset,
  };
}
