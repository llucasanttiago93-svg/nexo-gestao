// Chamada HTTP aos provedores, com tempo limite e erros já classificados.

import { ProviderUnavailableError, errorForStatus } from "./errors.ts";

export interface HttpRequest {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  readError?: (body: unknown) => string | null;
}

export async function requestJson<T = unknown>(request: HttpRequest): Promise<T> {
  let response: Response;

  try {
    response = await fetch(request.url, {
      method: request.method ?? "GET",
      headers: { Accept: "application/json", ...(request.body !== undefined ? { "Content-Type": "application/json" } : {}), ...request.headers },
      body: request.body !== undefined ? JSON.stringify(request.body) : undefined,
      signal: AbortSignal.timeout(request.timeoutMs ?? 60_000),
    });
  } catch (error) {
    throw new ProviderUnavailableError(`Sem resposta do provedor: ${error instanceof Error ? error.message : String(error)}`);
  }

  const text = await response.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  if (!response.ok) {
    console.error("Provedor respondeu com erro", response.status, request.method ?? "GET", new URL(request.url).pathname, text.slice(0, 2000));
    throw errorForStatus(response.status, request.readError?.(body) ?? null);
  }

  return body as T;
}
