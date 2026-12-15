/** Quem leva o pacote. */
export type ShippingCarrier = "correios" | "jadlog" | "loggi" | "jt" | "melhor_envio" | "own" | "other";

/** Quem gerou o envio: rastreio digitado ou etiqueta gerada pela transportadora. */
export type ShipmentSource = "manual" | "correios" | "melhor_envio";

/** Caixa do envio: peso em kg e medidas em cm. */
export interface PackageSize {
  weightKg: number;
  widthCm: number;
  heightCm: number;
  lengthCm: number;
}

export interface Shipment {
  id: string;
  orderId: string;
  carrier: ShippingCarrier;
  source: ShipmentSource;
  serviceCode: string | null;
  /** Ex.: "PAC", "SEDEX", ".Package". */
  serviceName: string | null;
  trackingCode: string | null;
  /** Quanto a loja pagou de frete. */
  freightCost: number | null;
  size: PackageSize | null;
  /** Último andamento da entrega. */
  trackingStatus: string | null;
  trackingUpdatedAt: string | null;
  status: "active" | "cancelled";
  createdAt: string;
}

/** Serviço do contrato dos Correios (código + nome que aparece na tela). */
export interface ShippingService {
  code: string;
  name: string;
}

export interface ShippingSettings {
  correiosEnvironment: "homologation" | "production";
  correiosUser: string | null;
  correiosCard: string | null;
  correiosContract: string | null;
  correiosConnectedAt: string | null;
  services: ShippingService[];
  /** Caixa usada quando os produtos não têm peso e medidas. */
  defaultPackage: PackageSize;
}

/** Preço e prazo de um serviço para o pedido. */
export interface QuoteOption {
  serviceCode: string;
  serviceName: string;
  price: number | null;
  days: number | null;
  problem: string | null;
}

/** Caixa de envio cadastrada pela empresa (pequena, média...). */
export interface ShippingBox {
  id: string;
  name: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  /** Peso da caixa vazia. */
  weightKg: number;
}

/** Caixa sugerida para o pedido e o que dá para trocar na hora. */
export interface PackageSuggestion {
  size: PackageSize;
  /** Caixa cadastrada escolhida; null = medidas digitadas ou caixa padrão. */
  boxId: string | null;
  boxes: ShippingBox[];
  /** Peso só dos produtos (sem a caixa). */
  contentWeightKg: number;
}

/** Peso e medidas de um item do pedido (do cadastro do produto). */
export interface PackageItem {
  quantity: number;
  weightKg: number;
  widthCm: number;
  heightCm: number;
  lengthCm: number;
}

/** Frete calculado para o carrinho: o pacote estimado e o preço e prazo de cada serviço. */
export interface CartQuote {
  size: PackageSize;
  /** Caixa cadastrada usada na conta; null = medidas dos produtos ou caixa padrão. */
  boxName: string | null;
  options: QuoteOption[];
}
