// Cifra o acesso à transportadora antes de guardar no banco (AES-GCM).
// Usa a mesma chave da nota fiscal (secret FISCAL_SECRET_KEY), que fica só nas Edge Functions.

import { ShippingError } from "./errors.ts";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (value: string) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

async function getKey(): Promise<CryptoKey> {
  const secret = Deno.env.get("FISCAL_SECRET_KEY");
  if (!secret || secret.length < 32) {
    console.error("FISCAL_SECRET_KEY ausente ou curta (mínimo 32 caracteres).");
    throw new ShippingError("O envio pelos Correios ainda não foi ativado no servidor. O responsável pelo sistema foi avisado.", 500);
  }

  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(secret));
  return crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function encryptSecret(value: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = encoder.encode(JSON.stringify(value));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await getKey(), data));
  return `v1:${toBase64(iv)}:${toBase64(cipher)}`;
}

export async function decryptSecret<T>(stored: string): Promise<T> {
  const [version, iv, cipher] = stored.split(":");
  if (version !== "v1" || !iv || !cipher) throw new Error("Formato de segredo desconhecido.");

  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(iv) }, await getKey(), fromBase64(cipher));
  return JSON.parse(decoder.decode(plain)) as T;
}
