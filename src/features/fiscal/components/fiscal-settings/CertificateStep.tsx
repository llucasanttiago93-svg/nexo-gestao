import { FileKey2, KeyRound, Upload } from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { getCertificateState } from "@/features/fiscal/fiscal.issuer.rules";
import { useCertificateUpload } from "@/features/fiscal/hooks/useCertificateUpload";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

const STATE_TEXT = {
  missing: { text: "Nenhum certificado enviado ainda.", className: "bg-gray-50 text-gray-700" },
  expired: { text: "Certificado vencido: renove com a certificadora e envie o novo.", className: "bg-red-50 text-red-800" },
  expiring: { text: "O certificado vence em menos de 30 dias. Renove logo.", className: "bg-amber-50 text-amber-800" },
  ok: { text: "Certificado em dia.", className: "bg-green-50 text-green-800" },
};

/** Área grande para escolher o arquivo, com o nome do arquivo escolhido. */
function CertificateFilePicker({ file, onChange }: { file: File | null; onChange: (file: File | null) => void }) {
  return (
    <label
      htmlFor="certificate-file"
      className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-6 text-center transition hover:border-[var(--color-primary)] hover:bg-blue-50/40"
    >
      {file ? <FileKey2 className="h-8 w-8 text-[var(--color-primary)]" aria-hidden="true" /> : <Upload className="h-8 w-8 text-gray-400" aria-hidden="true" />}
      <span className="text-sm font-medium text-[var(--color-text-primary)]">{file ? file.name : "Escolher arquivo do certificado"}</span>
      <span className="text-xs text-[var(--color-text-secondary)]">
        {file ? "Clique para trocar o arquivo." : "Arquivo .pfx ou .p12 que a certificadora entregou."}
      </span>
      <input
        id="certificate-file"
        type="file"
        accept=".pfx,.p12"
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        className="sr-only"
      />
    </label>
  );
}

/** Etapa 4: certificado digital A1, a "assinatura" da empresa na nota. */
export function CertificateStep({ settings, onDone }: { settings: FiscalSettings; onDone: () => void }) {
  const upload = useCertificateUpload(onDone);
  const state = STATE_TEXT[getCertificateState(settings.certificateExpiresAt)];
  const expires = settings.certificateExpiresAt ? new Date(settings.certificateExpiresAt).toLocaleDateString("pt-BR") : null;

  if (!settings.providerAccount) {
    return <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Faça a etapa 3 (conectar a empresa de nota fiscal) antes de enviar o certificado.</p>;
  }

  return (
    <div className="space-y-5">
      <p className={`rounded-lg p-3 text-sm ${state.className}`}>
        {state.text}
        {settings.certificateHolder ? ` ${settings.certificateHolder}` : ""}
        {expires ? ` · vence em ${expires}` : ""}
      </p>

      <CertificateFilePicker file={upload.file} onChange={upload.setFile} />

      <Input
        id="certificate-password"
        type="password"
        label="Senha do certificado"
        helperText="A senha que você criou ao baixar o certificado (a mesma usada no Bling)."
        autoComplete="new-password"
        value={upload.password}
        onChange={(event) => upload.setPassword(event.target.value)}
      />

      {upload.message && <p className={`text-sm ${upload.message.ok ? "text-green-700" : "text-red-700"}`}>{upload.message.text}</p>}

      <Button loading={upload.isPending} onClick={upload.submit}>
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        {settings.certificateExpiresAt ? "Enviar novo certificado" : "Enviar certificado"}
      </Button>
    </div>
  );
}
