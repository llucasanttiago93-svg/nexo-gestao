import { useMutation, type QueryKey } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { ordersQueryKeys } from "@/features/orders/hooks/orders.keys";
import {
  createOrder,
  updateOrderPaymentStatus,
  updateOrderStatus,
} from "@/features/orders/services/orders.write.service";
import { saveOpenOrder } from "@/features/orders/services/orders.open.service";

import type {
  OrderStatus,
  PaymentStatus,
} from "@/features/orders/orders.types";

const DASHBOARD_KEY = ["dashboard"];
const FINANCE_SUMMARY_KEY = ["finance", "summary"];

/** Um pedido novo mexe em pedidos, painel, financeiro e estoque. */
const AFTER_CREATE_KEYS: QueryKey[] = [
  ordersQueryKeys.all,
  DASHBOARD_KEY,
  ["finance", "receivables"],
  FINANCE_SUMMARY_KEY,
  ["finance", "cash-flow"],
  ["products"],
];

async function invalidateSequentially(keys: QueryKey[]) {
  for (const queryKey of keys) {
    await queryClient.invalidateQueries({ queryKey });
  }
}

function invalidateInBackground(keys: QueryKey[]) {
  for (const queryKey of keys) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

export function useCreateOrderMutation() {
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => invalidateSequentially(AFTER_CREATE_KEYS),
  });
}

/** Salvar pedido em aberto mexe nos mesmos lugares que criar um pedido (e no estoque dos produtos trocados). */
export function useSaveOpenOrderMutation() {
  return useMutation({
    mutationFn: saveOpenOrder,
    onSuccess: () => invalidateSequentially([...AFTER_CREATE_KEYS, ["inventory"]]),
  });
}

export function useUpdateOrderStatusMutation() {
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      updateOrderStatus(orderId, status),

    onSuccess: (_, { orderId }) =>
      invalidateInBackground([
        ordersQueryKeys.detail(orderId),
        ordersQueryKeys.all,
        DASHBOARD_KEY,
        // Cancelar estorna o financeiro e reativar reabre a cobrança (migração 036).
        ["finance"],
        ["pos"],
        // Cancelar ou reativar o pedido devolve/baixa o estoque (migração 027).
        ["products"],
        ["inventory"],
      ]),
  });
}

export function useUpdateOrderPaymentStatusMutation() {
  return useMutation({
    mutationFn: ({
      orderId,
      paymentStatus,
    }: {
      orderId: string;
      paymentStatus: PaymentStatus;
    }) => updateOrderPaymentStatus(orderId, paymentStatus),

    onSuccess: (_, { orderId }) =>
      invalidateInBackground([
        ordersQueryKeys.detail(orderId),
        ordersQueryKeys.all,
        DASHBOARD_KEY,
        FINANCE_SUMMARY_KEY,
        ["finance", "receivable"],
      ]),
  });
}
