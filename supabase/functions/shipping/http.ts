// Chamada HTTP à transportadora, com tempo limite e erros já classificados.

import { CarrierUnavailableError, errorForStatus } from "./errors.ts";

export interface HttpRequest {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  /** Tira a mensagem de erro da resposta (cada transportadora tem um formato). */
  readError?: (body: unknown) => string | null;
}

export interface HttpResult<T> {
  status: number;
  body: T;
}

async function send(request: HttpRequest): Promise<Response> {
  try {
    return await fetch(request.url, {
      method: request.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(request.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...request.headers,
      },
      body: request.body !== undefined ? JSON.stringify(request.body) : undefined,
      signal: AbortSignal.timeout(request.timeoutMs ?? 45_000),
    });
  } catch (error) {
    throw new CarrierUnavailableError(`Sem resposta da transportadora: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function parse(text: string): unknown {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

/** Faz a chamada e devolve o corpo em JSON; resposta de erro vira ShippingError ou CarrierUnavailableError. */
export async function requestJson<T = unknown>(request: HttpRequest): Promise<T> {
  const response = await send(request);
  const text = await response.text();
  const body = parse(text);

  if (!response.ok) {
    console.error("Transportadora respondeu com erro", response.status, request.method ?? "GET", new URL(request.url).pathname, text.slice(0, 2000));
    throw errorForStatus(response.status, request.readError?.(body) ?? null);
  }
  return body as T;
}

/** Igual a requestJson, mas devolve também o status (para quem precisa tratar 404 como "ainda não ficou pronto"). */
export async function requestWithStatus<T = unknown>(request: HttpRequest): Promise<HttpResult<T | null>> {
  const response = await send(request);
  const body = parse(await response.text());
  return { status: response.status, body: response.ok ? (body as T) : null };
}
