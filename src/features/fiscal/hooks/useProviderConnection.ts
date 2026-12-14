import { useState } from "react";

import { useConnectProviderMutation, useSyncIssuerMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { FiscalProviderName } from "@/features/fiscal/fiscal.types";

type Feedback = { text: string; ok: boolean } | null;

/** Conectar o provedor (login guardado só no servidor) e reenviar os dados da empresa. */
export function useProviderConnection(current: FiscalProviderName, onConnected?: () => void) {
  const [provider, setProvider] = useState<FiscalProviderName>(current);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<Feedback>(null);
  const connect = useConnectProviderMutation();
  const sync = useSyncIssuerMutation();

  const run = (action: () => Promise<unknown>, success: string) => {
    setMessage(null);
    return action()
      .then(() => {
        setMessage({ text: success, ok: true });
        return true;
      })
      .catch((error: unknown) => {
        setMessage({ text: getErrorMessage(error), ok: false });
        return false;
      });
  };

  const submit = async () => {
    const ok = await run(async () => {
      await connect.mutateAsync(provider === "dadosjah" ? { provider, email, password } : { provider, apiKey });
      setPassword("");
      setApiKey("");
    }, "Conectado. A chave fica guardada com segurança no servidor.");
    if (ok) {
      setEditing(false);
      onConnected?.();
    }
  };

  const sendCompany = () => void run(() => sync.mutateAsync(), "Dados da empresa reenviados ao provedor.");

  return {
    provider,
    setProvider,
    credentials: { email, password, apiKey },
    setters: { onEmail: setEmail, onPassword: setPassword, onApiKey: setApiKey },
    editing,
    setEditing,
    message,
    submit: () => void submit(),
    sendCompany,
    isConnecting: connect.isPending,
    isSyncing: sync.isPending,
  };
}
