import type { PackageSize, Shipment, ShipmentSource, ShippingCarrier, ShippingService, ShippingSettings } from "@/features/shipping/shipping.types";

type Numeric = number | string;

export const SHIPMENT_SELECT =
  "id, order_id, carrier, source, service_code, service_name, tracking_code, freight_cost, weight_kg, width_cm, height_cm, length_cm, tracking_status, tracking_updated_at, status, created_at";

export interface ShipmentRow {
  id: string;
  order_id: string;
  carrier: ShippingCarrier;
  source: ShipmentSource;
  service_code: string | null;
  service_name: string | null;
  tracking_code: string | null;
  freight_cost: Numeric | null;
  weight_kg: Numeric | null;
  width_cm: Numeric | null;
  height_cm: Numeric | null;
  length_cm: Numeric | null;
  tracking_status: string | null;
  tracking_updated_at: string | null;
  status: "active" | "cancelled";
  created_at: string;
}

export const SETTINGS_SELECT =
  "correios_environment, correios_user, correios_card, correios_contract, correios_connected_at, correios_services, default_weight_kg, default_width_cm, default_height_cm, default_length_cm";

export interface ShippingSettingsRow {
  correios_environment: "homologation" | "production";
  correios_user: string | null;
  correios_card: string | null;
  correios_contract: string | null;
  correios_connected_at: string | null;
  correios_services: ShippingService[] | null;
  default_weight_kg: Numeric;
  default_width_cm: Numeric;
  default_height_cm: Numeric;
  default_length_cm: Numeric;
}

const optional = (value: Numeric | null) => (value === null ? null : Number(value));

function mapSize(row: ShipmentRow): PackageSize | null {
  if (row.weight_kg === null) return null;
  return { weightKg: Number(row.weight_kg), widthCm: Number(row.width_cm ?? 0), heightCm: Number(row.height_cm ?? 0), lengthCm: Number(row.length_cm ?? 0) };
}

export function mapShipment(row: ShipmentRow): Shipment {
  return {
    id: row.id,
    orderId: row.order_id,
    carrier: row.carrier,
    source: row.source,
    serviceCode: row.service_code,
    serviceName: row.service_name,
    trackingCode: row.tracking_code,
    freightCost: optional(row.freight_cost),
    size: mapSize(row),
    trackingStatus: row.tracking_status,
    trackingUpdatedAt: row.tracking_updated_at,
    status: row.status,
    createdAt: row.created_at,
  };
}

/** Empresa sem configuração ainda: valores padrão (os mesmos do banco). */
export const DEFAULT_SETTINGS: ShippingSettings = {
  correiosEnvironment: "production",
  correiosUser: null,
  correiosCard: null,
  correiosContract: null,
  correiosConnectedAt: null,
  services: [
    { code: "03298", name: "PAC" },
    { code: "03220", name: "SEDEX" },
  ],
  defaultPackage: { weightKg: 0.3, widthCm: 15, heightCm: 10, lengthCm: 20 },
};

export function mapSettings(row: ShippingSettingsRow | null): ShippingSettings {
  if (!row) return DEFAULT_SETTINGS;
  return {
    correiosEnvironment: row.correios_environment,
    correiosUser: row.correios_user,
    correiosCard: row.correios_card,
    correiosContract: row.correios_contract,
    correiosConnectedAt: row.correios_connected_at,
    services: Array.isArray(row.correios_services) ? row.correios_services : [],
    defaultPackage: {
      weightKg: Number(row.default_weight_kg),
      widthCm: Number(row.default_width_cm),
      heightCm: Number(row.default_height_cm),
      lengthCm: Number(row.default_length_cm),
    },
  };
}
