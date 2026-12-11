import { KeyRound } from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { FiscalSectionTitle } from "@/features/fiscal/components/fiscal-settings/FiscalSectionTitle";
import { LABEL_CLASS, SECTION_CLASS } from "@/features/fiscal/components/fiscal-settings/fiscal-settings.styles";
import { getCertificateState } from "@/features/fiscal/fiscal.issuer.rules";
import { useCertificateUpload } from "@/features/fiscal/hooks/useCertificateUpload";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

const STATE_TEXT = {
  missing: { text: "Nenhum certificado enviado ainda.", className: "text-gray-600" },
  expired: { text: "Certificado vencido: renove com a certificadora e envie o novo.", className: "text-red-700" },
  expiring: { text: "O certificado vence em menos de 30 dias. Renove logo.", className: "text-amber-700" },
  ok: { text: "Certificado em dia.", className: "text-green-700" },
};

/** Certificado digital A1: é a "assinatura" da empresa na nota. */
export function CertificateCard({ settings }: { settings: FiscalSettings }) {
  const upload = useCertificateUpload();
  const state = STATE_TEXT[getCertificateState(settings.certificateExpiresAt)];
  const expires = settings.certificateExpiresAt ? new Date(settings.certificateExpiresAt).toLocaleDateString("pt-BR") : null;

  return (
    <section className={SECTION_CLASS}>
      <FiscalSectionTitle
        title="Certificado digital A1"
        description="Arquivo .pfx que a certificadora entrega (o mesmo usado no Bling). Ele vai direto ao provedor; o Nexo não guarda o arquivo nem a senha."
      />

      <p className={`text-sm ${state.className}`}>
        {state.text}
        {settings.certificateHolder ? ` ${settings.certificateHolder}` : ""}
        {expires ? ` · vence em ${expires}` : ""}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="certificate-file" className={LABEL_CLASS}>
            Arquivo do certificado
          </label>
          <input
            id="certificate-file"
            type="file"
            accept=".pfx,.p12"
            onChange={(event) => upload.setFile(event.target.files?.[0] ?? null)}
            className="block w-full text-sm"
          />
        </div>
        <Input
          id="certificate-password"
          type="password"
          label="Senha do certificado"
          autoComplete="new-password"
          value={upload.password}
          onChange={(event) => upload.setPassword(event.target.value)}
        />
      </div>

      {upload.message && <p className={`text-sm ${upload.message.ok ? "text-green-700" : "text-red-700"}`}>{upload.message.text}</p>}

      <Button disabled={!settings.providerAccount} loading={upload.isPending} onClick={upload.submit}>
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        Enviar certificado
      </Button>
      {!settings.providerAccount && <p className="text-xs text-gray-500">Conecte o provedor primeiro.</p>}
    </section>
  );
}
