import Input from "@/components/ui/Input";

import type { FiscalProviderName } from "@/features/fiscal/fiscal.types";

interface ProviderCredentialsFieldsProps {
  provider: FiscalProviderName;
  email: string;
  password: string;
  apiKey: string;
  onEmail: (value: string) => void;
  onPassword: (value: string) => void;
  onApiKey: (value: string) => void;
}

/** Login da Dados Jah ou chave da Dotcompany. */
export function ProviderCredentialsFields(props: ProviderCredentialsFieldsProps) {
  if (props.provider === "dotcompany") {
    return (
      <Input
        id="provider-api-key"
        label="Chave da API da Dotcompany"
        helperText="Fica no painel da Dotcompany. A que começa com dc_test_ só emite notas de teste; para notas de verdade, use a dc_live_."
        autoComplete="off"
        value={props.apiKey}
        onChange={(event) => props.onApiKey(event.target.value)}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        id="provider-email"
        type="email"
        label="E-mail da conta na Dados Jah"
        autoComplete="off"
        value={props.email}
        onChange={(event) => props.onEmail(event.target.value)}
      />
      <Input
        id="provider-password"
        type="password"
        label="Senha da conta na Dados Jah"
        autoComplete="new-password"
        value={props.password}
        onChange={(event) => props.onPassword(event.target.value)}
      />
    </div>
  );
}
