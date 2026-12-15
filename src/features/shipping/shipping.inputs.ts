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

/** Caixa sendo editada em Configurações (id null = caixa nova, ainda não salva). */
export interface BoxDraft {
  id: string | null;
  name: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
}

export interface ShippingPreferencesInput {
  services: ShippingService[];
  defaultPackage: PackageSize;
}
