import { ExternalLink } from "lucide-react";

import Input from "@/components/ui/Input";
import { DOTCOMPANY_KEYS_URL } from "@/features/fiscal/fiscal.constants";

import type { FiscalProviderName } from "@/features/fiscal/fiscal.types";

interface ProviderCredentialsFieldsProps {
  provider: FiscalProviderName;
  credentials: { email: string; password: string; apiKey: string };
  setters: { onEmail: (value: string) => void; onPassword: (value: string) => void; onApiKey: (value: string) => void };
}

/** Passo a passo para pegar a chave no painel da Dotcompany. */
function DotcompanyKeyGuide() {
  return (
    <div className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-[var(--color-text-secondary)]">
      <p className="font-medium text-[var(--color-text-primary)]">Como pegar a chave</p>
      <ol className="mt-1 list-decimal space-y-1 pl-5">
        <li>
          Abra o painel da Dotcompany:{" "}
          <a href={DOTCOMPANY_KEYS_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-[var(--color-primary)] underline">
            Chaves de API
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </li>
        <li>Crie uma chave de <strong>teste</strong> (sandbox) e marque as opções de emitir NF-e e NFC-e.</li>
        <li>Copie a chave (ela aparece uma vez só) e cole no campo abaixo.</li>
      </ol>
      <p className="mt-2 text-xs">Depois dos testes, troque pela chave de produção (começa com dc_live_) para emitir notas de verdade.</p>
    </div>
  );
}

/** Login da Dados Jah ou chave da Dotcompany. */
export function ProviderCredentialsFields({ provider, credentials, setters }: ProviderCredentialsFieldsProps) {
  if (provider === "dotcompany") {
    return (
      <>
        <DotcompanyKeyGuide />
        <Input
          id="provider-api-key"
          label="Chave da API da Dotcompany"
          placeholder="dc_test_..."
          autoComplete="off"
          value={credentials.apiKey}
          onChange={(event) => setters.onApiKey(event.target.value)}
        />
      </>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        id="provider-email"
        type="email"
        label="E-mail da conta na Dados Jah"
        autoComplete="off"
        value={credentials.email}
        onChange={(event) => setters.onEmail(event.target.value)}
      />
      <Input
        id="provider-password"
        type="password"
        label="Senha da conta na Dados Jah"
        autoComplete="new-password"
        value={credentials.password}
        onChange={(event) => setters.onPassword(event.target.value)}
      />
    </div>
  );
}
