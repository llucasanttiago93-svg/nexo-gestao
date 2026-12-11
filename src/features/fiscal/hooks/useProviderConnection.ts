import { useState } from "react";

import { useConnectProviderMutation, useSyncIssuerMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { FiscalProviderName } from "@/features/fiscal/fiscal.types";

/** Conectar o provedor (login guardado só no servidor) e enviar os dados da empresa. */
export function useProviderConnection(current: FiscalProviderName) {
  const [provider, setProvider] = useState<FiscalProviderName>(current);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const connect = useConnectProviderMutation();
  const sync = useSyncIssuerMutation();

  const run = (action: () => Promise<unknown>, success: string) => {
    setMessage(null);
    action()
      .then(() => setMessage({ text: success, ok: true }))
      .catch((error: unknown) => setMessage({ text: getErrorMessage(error), ok: false }));
  };

  const submit = () =>
    run(async () => {
      await connect.mutateAsync(provider === "dadosjah" ? { provider, email, password } : { provider, apiKey });
      setPassword("");
      setApiKey("");
    }, "Provedor conectado. O login fica guardado com segurança no servidor.");

  const sendCompany = () => run(() => sync.mutateAsync(), "Dados da empresa enviados ao provedor.");

  return {
    provider,
    setProvider,
    email,
    setEmail,
    password,
    setPassword,
    apiKey,
    setApiKey,
    message,
    submit,
    sendCompany,
    isConnecting: connect.isPending,
    isSyncing: sync.isPending,
  };
}
