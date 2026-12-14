import { CheckCircle2, Plug, RefreshCw } from "lucide-react";

import Button from "@/components/ui/Button";
import { ProviderCredentialsFields } from "@/features/fiscal/components/fiscal-settings/ProviderCredentialsFields";
import { LABEL_CLASS, SELECT_CLASS } from "@/features/fiscal/components/fiscal-settings/fiscal-settings.styles";
import { PROVIDER_OPTIONS } from "@/features/fiscal/fiscal.constants";
import { formatDateTime } from "@/features/fiscal/fiscal.format";
import { useProviderConnection } from "@/features/fiscal/hooks/useProviderConnection";

import type { FiscalProviderName, FiscalSettings } from "@/features/fiscal/fiscal.types";

type Connection = ReturnType<typeof useProviderConnection>;

const providerLabel = (value: FiscalProviderName) => PROVIDER_OPTIONS.find((item) => item.value === value)?.label ?? value;

function ConnectedState({ settings, connection }: { settings: FiscalSettings; connection: Connection }) {
  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        Conectado: {providerLabel(settings.provider)} ({settings.providerAccount})
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => connection.setEditing(true)}>
          <Plug className="h-4 w-4" aria-hidden="true" />
          Trocar a chave ou o provedor
        </Button>
        <Button variant="ghost" loading={connection.isSyncing} onClick={connection.sendCompany}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Reenviar dados da empresa
        </Button>
      </div>
      <p className="text-xs leading-5 text-gray-500">
        O Nexo envia os dados da empresa sozinho antes da primeira nota. Use &quot;Reenviar&quot; só se mudou o CNPJ, o endereço ou o telefone.
        {settings.providerSyncedAt && ` Último envio: ${formatDateTime(settings.providerSyncedAt)}.`}
      </p>
    </div>
  );
}

function ConnectForm({ connected, connection }: { connected: boolean; connection: Connection }) {
  const option = PROVIDER_OPTIONS.find((item) => item.value === connection.provider);

  return (
    <div className="space-y-5">
      <ProviderCredentialsFields provider={connection.provider} credentials={connection.credentials} setters={connection.setters} />

      <div className="flex flex-wrap gap-2">
        <Button loading={connection.isConnecting} onClick={connection.submit}>
          <Plug className="h-4 w-4" aria-hidden="true" />
          Conectar
        </Button>
        {connected && (
          <Button variant="ghost" onClick={() => connection.setEditing(false)}>
            Cancelar
          </Button>
        )}
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer text-[var(--color-text-secondary)]">Usar outra empresa de nota fiscal</summary>
        <div className="mt-3">
          <label htmlFor="provider" className={LABEL_CLASS}>
            Empresa de nota fiscal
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
      </details>
    </div>
  );
}

/** Etapa 3: ligar o Nexo à empresa que leva a nota até a SEFAZ. */
export function ProviderStep({ settings, onDone }: { settings: FiscalSettings; onDone: () => void }) {
  const connection = useProviderConnection(settings.provider, onDone);
  const connected = Boolean(settings.providerAccount);

  return (
    <div className="space-y-4">
      {connected && !connection.editing ? (
        <ConnectedState settings={settings} connection={connection} />
      ) : (
        <ConnectForm connected={connected} connection={connection} />
      )}
      {connection.message && (
        <p className={`text-sm ${connection.message.ok ? "text-green-700" : "text-red-700"}`}>{connection.message.text}</p>
      )}
    </div>
  );
}
