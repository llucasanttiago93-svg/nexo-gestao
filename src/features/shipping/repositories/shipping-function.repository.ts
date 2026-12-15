import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

/** Ações da Edge Function shipping (fala com os Correios). */
export type ShippingFunctionAction = "connect-correios" | "quote" | "quote-zip" | "create-label" | "label-file" | "cancel-label" | "track";

interface FunctionResponse<T> {
  success?: boolean;
  data?: T;
  error?: string;
}

const FALLBACK = "Não foi possível falar com o serviço de envio";

async function readErrorMessage(error: { context?: unknown }): Promise<string | null> {
  if (!(error.context instanceof Response)) return null;
  try {
    const body = (await error.context.json()) as FunctionResponse<unknown>;
    return body.error ?? null;
  } catch {
    return null;
  }
}

/** Chama a Edge Function. Mensagens do servidor já vêm em português simples. */
export async function invokeShippingFunction<T>(action: ShippingFunctionAction, body: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke<FunctionResponse<T>>("shipping", {
    body: { action, ...body },
  });

  if (error) {
    const message = await readErrorMessage(error);
    const status = error.context instanceof Response ? error.context.status : 0;
    // 5xx: falha do servidor, registrada para o responsável; 4xx: aviso para quem usa.
    if (message && status >= 500) throw new SystemError(message.replace(/\. O responsável.*$/, ""), `shipping (${action}) ${status}: ${message}`);
    if (message) throw new Error(message);
    throw new SystemError(FALLBACK, `Função shipping (${action}): ${error.message}`);
  }

  if (!data?.success) throw new Error(data?.error || FALLBACK);
  return data.data as T;
}
