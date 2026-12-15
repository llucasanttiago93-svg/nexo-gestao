// Etiqueta do pedido: cotar, gerar, baixar o PDF, cancelar e consultar o rastreio.

import type { SupabaseClient } from "@supabase/supabase-js";

import { getPartyProblem } from "./correios/correios.mapper.ts";
import { CarrierUnavailableError, ShippingError, UNAVAILABLE } from "./errors.ts";
import { findOrderForLabel, findSender } from "./order-source.repository.ts";
import { getPackageProblem, readPackage } from "./package.rules.ts";
import { loadProvider } from "./providers.ts";
import { findShipment, hasActiveShipment, insertShipment, updateShipment } from "./shipping.repository.ts";

export interface Clients {
  user: SupabaseClient;
  admin: SupabaseClient;
  organizationId: string;
  userId: string;
}

type Json = Record<string, unknown>;

const id = (value: unknown, what: string) => {
  if (typeof value !== "string" || !value) throw new ShippingError(`${what} não informado.`);
  return value;
};

/** Os Correios mandam a hora de Brasília sem fuso ("2026-12-10T14:00:00"); sem data, agora. */
function withBrasiliaOffset(date: string | null): string {
  if (!date) return new Date().toISOString();
  return /T\d{2}:\d{2}(:\d{2})?(\.\d+)?$/.test(date) ? `${date}-03:00` : date;
}

/** Sem resposta da transportadora vira uma mensagem simples. */
function friendly<T>(promise: Promise<T>): Promise<T> {
  return promise.catch((error) => {
    if (error instanceof CarrierUnavailableError) throw new ShippingError(UNAVAILABLE, 503);
    throw error;
  });
}

async function loadLabelData(clients: Clients, orderId: string) {
  const [order, sender] = await Promise.all([
    findOrderForLabel(clients.admin, clients.organizationId, orderId),
    findSender(clients.admin, clients.organizationId),
  ]);
  if (!order.recipient) throw new ShippingError("Escolha o cliente do pedido antes de gerar a etiqueta.");
  const problem = getPartyProblem(sender, "sender") ?? getPartyProblem(order.recipient, "recipient");
  if (problem) throw new ShippingError(problem);
  return { order, sender, recipient: order.recipient };
}

export async function quoteOrder(clients: Clients, body: Json) {
  const size = readPackage(body.package);
  const sizeProblem = getPackageProblem(size);
  if (sizeProblem) throw new ShippingError(sizeProblem);

  const { sender, recipient } = await loadLabelData(clients, id(body.orderId, "Pedido"));
  const { settings, provider } = await loadProvider(clients.admin, clients.organizationId);
  return friendly(
    Promise.all(settings.correios_services.map((service) => provider.quote({ from: sender.zipCode ?? "", to: recipient.zipCode ?? "", size, service }))),
  );
}

export async function createOrderLabel(clients: Clients, body: Json) {
  const orderId = id(body.orderId, "Pedido");
  const size = readPackage(body.package);
  const sizeProblem = getPackageProblem(size);
  if (sizeProblem) throw new ShippingError(sizeProblem);
  if (await hasActiveShipment(clients.admin, clients.organizationId, orderId)) {
    throw new ShippingError("Este pedido já tem um envio. Cancele o envio atual para gerar outra etiqueta.");
  }

  const { settings, provider } = await loadProvider(clients.admin, clients.organizationId);
  const service = settings.correios_services.find((item) => item.code === body.serviceCode);
  if (!service) throw new ShippingError("Escolha o serviço dos Correios (PAC, SEDEX...).");

  const { order, sender, recipient } = await loadLabelData(clients, orderId);
  const label = await friendly(
    provider.createLabel({ serviceCode: service.code, orderNumber: order.orderNumber, sender, recipient, size, items: order.items, invoice: order.invoice }),
  );
  const price = typeof body.price === "number" && body.price >= 0 ? body.price : null;

  return insertShipment(clients.admin, {
    organization_id: clients.organizationId,
    order_id: orderId,
    user_id: clients.userId,
    carrier: "correios",
    source: "correios",
    service_code: service.code,
    service_name: service.name,
    tracking_code: label.trackingCode,
    provider_ref: label.providerRef,
    freight_cost: price,
    weight_kg: size.weightKg,
    width_cm: size.widthCm,
    height_cm: size.heightCm,
    length_cm: size.lengthCm,
  });
}

async function findLabelShipment(clients: Clients, body: Json) {
  const shipment = await findShipment(clients.admin, clients.organizationId, id(body.shipmentId, "Envio"));
  if (shipment.source !== "correios" || !shipment.provider_ref) throw new ShippingError("Este envio não tem etiqueta dos Correios.");
  return shipment;
}

export async function getLabelFile(clients: Clients, body: Json) {
  const shipment = await findLabelShipment(clients, body);
  const { provider } = await loadProvider(clients.admin, clients.organizationId);
  const base64 = await friendly(provider.labelPdf(shipment.provider_ref ?? ""));
  return { base64, contentType: "application/pdf", fileName: `etiqueta-${shipment.tracking_code ?? shipment.id.slice(0, 8)}.pdf` };
}

export async function cancelOrderLabel(clients: Clients, body: Json) {
  const shipment = await findLabelShipment(clients, body);
  if (shipment.status === "cancelled") return { cancelled: true };
  const { provider } = await loadProvider(clients.admin, clients.organizationId);
  await friendly(provider.cancelLabel(shipment.provider_ref ?? ""));
  await updateShipment(clients.admin, clients.organizationId, shipment.id, { status: "cancelled", cancelled_at: new Date().toISOString() });
  return { cancelled: true };
}

export async function trackShipment(clients: Clients, body: Json) {
  const shipment = await findShipment(clients.admin, clients.organizationId, id(body.shipmentId, "Envio"));
  if (shipment.carrier !== "correios") throw new ShippingError("O Nexo consulta o rastreio só dos Correios. Use o link da transportadora.");
  if (!shipment.tracking_code) throw new ShippingError("Este envio ainda não tem código de rastreio.");
  const { provider } = await loadProvider(clients.admin, clients.organizationId);
  const info = await friendly(provider.track(shipment.tracking_code));
  const values = { tracking_status: info.status ?? "Sem andamento ainda", tracking_updated_at: withBrasiliaOffset(info.updatedAt) };
  await updateShipment(clients.admin, clients.organizationId, shipment.id, values);
  return values;
}
