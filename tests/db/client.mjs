// Cliente do Supabase para os testes do banco. Lê .env (URL e chave públicas) e
// .env.test.local (login da conta de teste; fica fora do Git).
import { existsSync, readFileSync } from "node:fs";

import { createClient } from "@supabase/supabase-js";

const root = new URL("../../", import.meta.url);

function readEnv(name) {
  const file = new URL(name, root);
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, "utf8").split(/\r?\n/).filter((line) => line.includes("=") && !line.startsWith("#")).map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index).trim(), line.slice(index + 1).trim().replace(/^["']|["']$/g, "")];
    }),
  );
}

const env = { ...readEnv(".env"), ...readEnv(".env.test.local"), ...process.env };
for (const key of ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "E2E_EMAIL", "E2E_PASSWORD", "E2E_ORG_ID"]) {
  if (!env[key]) throw new Error(`Falta ${key}. Veja tests/db/README.md.`);
}

export const TEST_ORG = env.E2E_ORG_ID;
export const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });

export async function login() {
  const { error } = await sb.auth.signInWithPassword({ email: env.E2E_EMAIL, password: env.E2E_PASSWORD });
  if (error) throw new Error("Login da conta de teste: " + error.message);
  return sb;
}
