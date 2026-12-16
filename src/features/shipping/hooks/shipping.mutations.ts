import { useMutation, useQueryClient } from "@tanstack/react-query";

import { shippingKeys } from "@/features/shipping/hooks/shipping.keys";
import { cancelShipment, refreshTracking, saveManualShipment } from "@/features/shipping/services/shipments.service";
import { saveShippingBoxes } from "@/features/shipping/services/shipping-boxes.service";
import { createCorreiosLabel, quoteOrderShipping } from "@/features/shipping/services/shipping-labels.service";
import { quoteCartShipping, type PackageChoice } from "@/features/shipping/services/shipping-quote.service";
import { connectCorreios, updateShippingPreferences } from "@/features/shipping/services/shipping-settings.service";

import type { CartLine } from "@/features/shipping/shipping.quote.rules";
import type { PackageSize, Shipment } from "@/features/shipping/shipping.types";

/** Depois de mexer no envio, o cartão do pedido busca de novo. */
function useInvalidateShipment() {
  const queryClient = useQueryClient();
  return (orderId: string) => queryClient.invalidateQueries({ queryKey: shippingKeys.shipment(orderId) });
}

export function useSaveManualShipmentMutation() {
  const invalidate = useInvalidateShipment();
  return useMutation({ mutationFn: saveManualShipment, onSuccess: (_, input) => invalidate(input.orderId) });
}

export function useCreateLabelMutation() {
  const invalidate = useInvalidateShipment();
  return useMutation({ mutationFn: createCorreiosLabel, onSuccess: (_, input) => invalidate(input.orderId) });
}

export function useCancelShipmentMutation() {
  const invalidate = useInvalidateShipment();
  return useMutation({ mutationFn: (shipment: Shipment) => cancelShipment(shipment), onSuccess: (_, shipment) => invalidate(shipment.orderId) });
}

export function useRefreshTrackingMutation() {
  const invalidate = useInvalidateShipment();
  return useMutation({ mutationFn: (shipment: Shipment) => refreshTracking(shipment.id), onSuccess: (_, shipment) => invalidate(shipment.orderId) });
}

export function useQuoteMutation() {
  return useMutation({ mutationFn: ({ orderId, size }: { orderId: string; size: PackageSize }) => quoteOrderShipping(orderId, size) });
}

export function useConnectCorreiosMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: connectCorreios, onSuccess: () => queryClient.invalidateQueries({ queryKey: shippingKeys.settings() }) });
}

/** Caixas mudam a sugestão de todos os pedidos: invalida tudo do envio. */
export function useSaveShippingBoxesMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: saveShippingBoxes, onSuccess: () => queryClient.invalidateQueries({ queryKey: shippingKeys.all }) });
}

export function useSaveShippingPreferencesMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: updateShippingPreferences, onSuccess: () => queryClient.invalidateQueries({ queryKey: shippingKeys.all }) });
}

/** Frete do carrinho (Novo pedido e PDV), antes de existir o pedido. */
export function useCartQuoteMutation() {
  return useMutation({
    mutationFn: ({ zipCode, lines, choice }: { zipCode: string; lines: CartLine[]; choice?: PackageChoice }) => quoteCartShipping(zipCode, lines, choice ?? null),
  });
}
