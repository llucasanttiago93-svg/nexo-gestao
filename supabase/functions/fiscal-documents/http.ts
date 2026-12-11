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

/** Baixa um arquivo (PDF ou XML) e devolve em base64, para passar pelo JSON da função. */
export async function requestFileBase64(request: { url: string; headers?: Record<string, string>; timeoutMs?: number }) {
  let response: Response;
  try {
    response = await fetch(request.url, { headers: request.headers, signal: AbortSignal.timeout(request.timeoutMs ?? 60_000) });
  } catch (error) {
    throw new ProviderUnavailableError(`Sem resposta do provedor: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (!response.ok) {
    console.error("Provedor recusou o arquivo", response.status, new URL(request.url).pathname);
    throw errorForStatus(response.status, null);
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return { base64: btoa(binary), contentType: response.headers.get("content-type") ?? "application/octet-stream" };
}
