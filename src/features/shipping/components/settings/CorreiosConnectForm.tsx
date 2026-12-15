import type { FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { LearnMore } from "@/components/ui/LearnMore";
import { TextField } from "@/components/ui/TextField";
import { useCorreiosConnectForm } from "@/features/shipping/hooks/useCorreiosConnectForm";

import type { ShippingSettings } from "@/features/shipping/shipping.types";

/** Liga o contrato dos Correios: o Nexo testa o acesso antes de guardar. */
export function CorreiosConnectForm({ settings }: { settings: ShippingSettings }) {
  const form = useCorreiosConnectForm(settings);
  const connected = Boolean(settings.correiosConnectedAt);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    form.submit();
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Contrato dos Correios</h2>
        <p className="mt-1 text-sm text-slate-500">Com o contrato ligado, o Nexo gera a etiqueta já paga, com código de rastreio.</p>
        <LearnMore className="mt-1">
          O código de acesso é gerado no site CWS dos Correios (cws.correios.com.br), entrando com o mesmo usuário do Meu Correios.
          Se aparecer erro de permissão, peça ao seu consultor dos Correios para liberar as APIs de pré-postagem, preço, prazo e rastro.
        </LearnMore>
      </div>

      {connected && (
        <p className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Ligado{settings.correiosContract ? ` ao contrato ${settings.correiosContract}` : ""}, cartão {settings.correiosCard}
          {settings.correiosEnvironment === "homologation" ? " (ambiente de teste)" : ""}.
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField id="correios-user" label="Usuário do Meu Correios" value={form.values.user} onChange={(event) => form.change("user", event.target.value)} autoComplete="off" />
          <TextField id="correios-code" label="Código de acesso à API" type="password" value={form.values.accessCode} onChange={(event) => form.change("accessCode", event.target.value)} autoComplete="new-password" placeholder={connected ? "Guardado (digite para trocar)" : ""} />
          <TextField id="correios-card" label="Cartão de postagem" value={form.values.card} onChange={(event) => form.change("card", event.target.value)} inputMode="numeric" autoComplete="off" />
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.values.environment === "homologation"} onChange={(event) => form.change("environment", event.target.checked ? "homologation" : "production")} />
          Usar o ambiente de teste dos Correios (as etiquetas não valem para postar)
        </label>

        {form.error && <InlineAlert message={form.error} />}
        <div className="flex items-center gap-3">
          <Button type="submit" loading={form.isSaving}>{connected ? "Testar e salvar de novo" : "Ligar os Correios"}</Button>
          {form.saved && <span className="text-sm text-green-700">Correios ligados.</span>}
        </div>
      </form>
    </section>
  );
}
