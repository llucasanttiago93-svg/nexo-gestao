import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

/** Ações da Edge Function fiscal-documents (fala com o provedor de nota fiscal). */
export type FiscalFunctionAction = "connect" | "sync-issuer" | "certificate" | "nfce-csc" | "emit" | "refresh" | "cancel" | "correct" | "file";

interface FunctionResponse<T> {
  success?: boolean;
  data?: T;
  error?: string;
}

const FALLBACK = "Não foi possível falar com o serviço de nota fiscal";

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
export async function invokeFiscalFunction<T>(action: FiscalFunctionAction, body: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke<FunctionResponse<T>>("fiscal-documents", {
    body: { action, ...body },
  });

  if (error) {
    const message = await readErrorMessage(error);
    const status = error.context instanceof Response ? error.context.status : 0;
    // 5xx: falha do servidor, registrada para o responsável; 4xx: aviso para quem usa.
    if (message && status >= 500) throw new SystemError(message.replace(/\. O responsável.*$/, ""), `fiscal-documents (${action}) ${status}: ${message}`);
    if (message) throw new Error(message);
    throw new SystemError(FALLBACK, `Função fiscal-documents (${action}): ${error.message}`);
  }

  if (!data?.success) throw new Error(data?.error || FALLBACK);
  return data.data as T;
}
