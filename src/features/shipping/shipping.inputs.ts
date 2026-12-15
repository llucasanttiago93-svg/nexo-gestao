import type { PackageSize, ShippingCarrier, ShippingService } from "@/features/shipping/shipping.types";

/** Rastreio digitado à mão (Jadlog, Loggi, motoboy, Correios no balcão...). */
export interface ManualShipmentInput {
  orderId: string;
  carrier: ShippingCarrier;
  serviceName: string;
  trackingCode: string;
  freightCost: number | null;
}

/** Etiqueta gerada pelos Correios. */
export interface LabelInput {
  orderId: string;
  serviceCode: string;
  package: PackageSize;
  /** Preço da cotação, guardado como frete pago. */
  price: number | null;
}

export interface CorreiosConnectInput {
  user: string;
  accessCode: string;
  card: string;
  environment: "homologation" | "production";
}

export interface ShippingPreferencesInput {
  services: ShippingService[];
  defaultPackage: PackageSize;
}
