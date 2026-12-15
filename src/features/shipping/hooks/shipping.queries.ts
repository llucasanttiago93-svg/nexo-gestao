import { useQuery } from "@tanstack/react-query";

import { shippingKeys } from "@/features/shipping/hooks/shipping.keys";
import { getOrderShipment, getSuggestedPackage } from "@/features/shipping/services/shipments.service";
import { getShippingSettings } from "@/features/shipping/services/shipping-settings.service";

export function useShippingSettingsQuery() {
  return useQuery({ queryKey: shippingKeys.settings(), queryFn: getShippingSettings });
}

export function useOrderShipmentQuery(orderId: string) {
  return useQuery({ queryKey: shippingKeys.shipment(orderId), queryFn: () => getOrderShipment(orderId) });
}

/** Caixa sugerida para o pedido (só busca quando a janela da etiqueta abre). */
export function useSuggestedPackageQuery(orderId: string, enabled: boolean) {
  return useQuery({ queryKey: shippingKeys.package(orderId), queryFn: () => getSuggestedPackage(orderId), enabled });
}
