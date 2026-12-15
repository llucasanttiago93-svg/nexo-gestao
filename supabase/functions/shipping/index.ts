// Edge Function shipping: única ponte entre o Nexo e a transportadora (hoje, Correios com contrato).
// O código de acesso da transportadora nunca vai para o navegador.
//
// Ações (POST { action, ... }):
//   connect-correios → { user, accessCode, card, environment }          (settings.edit)
//   quote            → { orderId, package }                              (orders.view)
//   quote-zip        → { zipCode, package }  antes de criar o pedido      (orders.create)
//   create-label     → { orderId, serviceCode, package, price? }         (orders.edit)
//   label-file       → { shipmentId }  PDF da etiqueta em base64         (orders.view)
//   cancel-label     → { shipmentId }                                    (orders.edit)
//   track            → { shipmentId }  último andamento da entrega       (orders.view)
// package = { weightKg, widthCm, heightCm, lengthCm }

import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

import { getOrganizationId, requirePermission, type ShippingPermission } from "./access.ts";
import { ShippingError } from "./errors.ts";
import { cancelOrderLabel, createOrderLabel, getLabelFile, quoteOrder, trackShipment, type Clients } from "./labels.service.ts";
import { quoteByZip } from "./quote.service.ts";
import { connectCorreios } from "./setup.service.ts";

type Json = Record<string, unknown>;
type Handler = (clients: Clients, body: Json) => Promise<unknown>;

const ACTIONS: Record<string, { permission: ShippingPermission; handler: Handler }> = {
  "connect-correios": { permission: "settings.edit", handler: connectCorreios },
  quote: { permission: "orders.view", handler: quoteOrder },
  "quote-zip": { permission: "orders.create", handler: quoteByZip },
  "create-label": { permission: "orders.edit", handler: createOrderLabel },
  "label-file": { permission: "orders.view", handler: getLabelFile },
  "cancel-label": { permission: "orders.edit", handler: cancelOrderLabel },
  track: { permission: "orders.view", handler: trackShipment },
};

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method !== "POST") return Response.json({ error: "Método não permitido." }, { status: 405 });

    try {
      if (!ctx.userClaims?.id) throw new ShippingError("Sua sessão terminou. Entre de novo no sistema.", 401);

      const body = (await req.json().catch(() => null)) as Json | null;
      const action = body && typeof body.action === "string" ? ACTIONS[body.action] : undefined;
      if (!body || !action) throw new ShippingError("Pedido inválido.");

      await requirePermission(ctx.supabase, action.permission);
      const organizationId = await getOrganizationId(ctx.supabase);
      const data = await action.handler({ user: ctx.supabase, admin: ctx.supabaseAdmin, organizationId, userId: ctx.userClaims.id }, body);

      return Response.json({ success: true, data });
    } catch (error) {
      if (error instanceof ShippingError) return Response.json({ error: error.message }, { status: error.status });

      console.error("Erro inesperado em shipping", error);
      return Response.json(
        { error: "Algo deu errado com o envio. O responsável pelo sistema foi avisado." },
        { status: 500 },
      );
    }
  }),
};
