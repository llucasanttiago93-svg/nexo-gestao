// Edge Function fiscal-documents: única ponte entre o Nexo e o provedor de nota fiscal.
// O login do provedor nunca vai para o navegador.
//
// Ações (POST { action, ... }):
//   connect      → { provider, email, password } ou { provider, apiKey }   (invoices.edit)
//   sync-issuer  → { emit }                                                 (invoices.edit)
//   certificate  → { file (base64), password, extension }                  (invoices.edit)
//   nfce-csc     → { id, token }                                           (invoices.edit)
//   emit         → { documentId }                                          (invoices.create)
//   refresh      → { documentId }                                          (invoices.view)
//   cancel       → { documentId, reason }                                  (invoices.cancel)
//   correct      → { documentId, text }  carta de correção                 (invoices.create)
//   file         → { documentId, kind: "pdf" | "xml" }                     (invoices.view)

import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

import { getOrganizationId, requirePermission, type InvoiceAction } from "./access.ts";
import { correctDocument } from "./correction.service.ts";
import { cancelDocument, emitDocument, refreshDocument, type Clients } from "./documents.service.ts";
import { FiscalError } from "./errors.ts";
import { downloadDocumentFile } from "./file.service.ts";
import { connectProvider, saveNfceCsc, syncIssuer, uploadCertificate } from "./setup.service.ts";

type Json = Record<string, unknown>;
type Handler = (clients: Clients, body: Json) => Promise<unknown>;

const documentId = (body: Json) => {
  if (typeof body.documentId !== "string" || !body.documentId) throw new FiscalError("Nota fiscal não informada.");
  return body.documentId;
};

const ACTIONS: Record<string, { permission: InvoiceAction; handler: Handler }> = {
  connect: { permission: "edit", handler: connectProvider },
  "sync-issuer": { permission: "edit", handler: syncIssuer },
  certificate: { permission: "edit", handler: uploadCertificate },
  "nfce-csc": { permission: "edit", handler: saveNfceCsc },
  emit: { permission: "create", handler: (clients, body) => emitDocument(clients, documentId(body)) },
  refresh: { permission: "view", handler: (clients, body) => refreshDocument(clients, documentId(body)) },
  cancel: { permission: "cancel", handler: (clients, body) => cancelDocument(clients, documentId(body), String(body.reason ?? "")) },
  file: { permission: "view", handler: (clients, body) => downloadDocumentFile(clients, documentId(body), body.kind) },
  correct: { permission: "create", handler: (clients, body) => correctDocument(clients, documentId(body), String(body.text ?? "")) },
};

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method !== "POST") return Response.json({ error: "Método não permitido." }, { status: 405 });

    try {
      if (!ctx.userClaims?.id) throw new FiscalError("Sua sessão terminou. Entre de novo no sistema.", 401);

      const body = (await req.json().catch(() => null)) as Json | null;
      const action = body && typeof body.action === "string" ? ACTIONS[body.action] : undefined;
      if (!body || !action) throw new FiscalError("Pedido inválido.");

      await requirePermission(ctx.supabase, action.permission);
      const organizationId = await getOrganizationId(ctx.supabase);
      const data = await action.handler({ user: ctx.supabase, admin: ctx.supabaseAdmin, organizationId, userId: ctx.userClaims.id }, body);

      return Response.json({ success: true, data });
    } catch (error) {
      if (error instanceof FiscalError) return Response.json({ error: error.message }, { status: error.status });

      console.error("Erro inesperado em fiscal-documents", error);
      return Response.json(
        { error: "Algo deu errado com a nota fiscal. O responsável pelo sistema foi avisado." },
        { status: 500 },
      );
    }
  }),
};
