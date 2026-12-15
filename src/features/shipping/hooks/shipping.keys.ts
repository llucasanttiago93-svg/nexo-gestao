export const shippingKeys = {
  all: ["shipping"] as const,
  settings: () => [...shippingKeys.all, "settings"] as const,
  boxes: () => [...shippingKeys.all, "boxes"] as const,
  shipment: (orderId: string) => [...shippingKeys.all, "shipment", orderId] as const,
  package: (orderId: string) => [...shippingKeys.all, "package", orderId] as const,
};
