import { CheckCircle2, Plug, Upload } from "lucide-react";

import Button from "@/components/ui/Button";
import { FiscalSectionTitle } from "@/features/fiscal/components/fiscal-settings/FiscalSectionTitle";
import { ProviderCredentialsFields } from "@/features/fiscal/components/fiscal-settings/ProviderCredentialsFields";
import { LABEL_CLASS, SECTION_CLASS, SELECT_CLASS } from "@/features/fiscal/components/fiscal-settings/fiscal-settings.styles";
import { PROVIDER_OPTIONS } from "@/features/fiscal/fiscal.constants";
import { formatDateTime } from "@/features/fiscal/fiscal.format";
import { useProviderConnection } from "@/features/fiscal/hooks/useProviderConnection";

import type { FiscalProviderName, FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Provedor que transmite a nota para a SEFAZ (cobra por nota). */
export function ProviderConnectCard({ settings }: { settings: FiscalSettings }) {
  const connection = useProviderConnection(settings.provider);
  const option = PROVIDER_OPTIONS.find((item) => item.value === connection.provider);

  return (
    <section className={SECTION_CLASS}>
      <FiscalSectionTitle
        title="Provedor de nota fiscal"
        description="A empresa que leva a nota até a SEFAZ. Seu login fica guardado cifrado no servidor e nunca aparece na tela."
      />

      {settings.providerAccount && (
        <p className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Conectado: {PROVIDER_OPTIONS.find((item) => item.value === settings.provider)?.label} ({settings.providerAccount})
        </p>
      )}

      <div>
        <label htmlFor="provider" className={LABEL_CLASS}>
          Provedor
        </label>
        <select
          id="provider"
          value={connection.provider}
          onChange={(event) => connection.setProvider(event.target.value as FiscalProviderName)}
          className={SELECT_CLASS}
        >
          {PROVIDER_OPTIONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        {option && <p className="mt-1.5 text-xs text-gray-500">{option.description}</p>}
      </div>

      <ProviderCredentialsFields
        provider={connection.provider}
        email={connection.email}
        password={connection.password}
        apiKey={connection.apiKey}
        onEmail={connection.setEmail}
        onPassword={connection.setPassword}
        onApiKey={connection.setApiKey}
      />

      {connection.message && (
        <p className={`text-sm ${connection.message.ok ? "text-green-700" : "text-red-700"}`}>{connection.message.text}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button loading={connection.isConnecting} onClick={connection.submit}>
          <Plug className="h-4 w-4" aria-hidden="true" />
          {settings.providerAccount ? "Conectar de novo / trocar" : "Conectar"}
        </Button>
        {settings.providerAccount && settings.provider === "dadosjah" && (
          <Button variant="secondary" loading={connection.isSyncing} onClick={connection.sendCompany}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Enviar dados da empresa ao provedor
          </Button>
        )}
      </div>

      {settings.providerSyncedAt && (
        <p className="text-xs text-gray-500">Dados da empresa enviados em {formatDateTime(settings.providerSyncedAt)}.</p>
      )}
    </section>
  );
}
