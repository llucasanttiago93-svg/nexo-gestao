import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { FiscalSectionTitle } from "@/features/fiscal/components/fiscal-settings/FiscalSectionTitle";
import { SECTION_CLASS } from "@/features/fiscal/components/fiscal-settings/fiscal-settings.styles";
import { useNfceCsc } from "@/features/fiscal/hooks/useCertificateUpload";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Código CSC: só para quem vai emitir cupom (NFC-e) no balcão. */
export function NfceCscCard({ settings }: { settings: FiscalSettings }) {
  const csc = useNfceCsc(settings.nfceCscId);

  return (
    <section className={SECTION_CLASS}>
      <FiscalSectionTitle
        title="Cupom fiscal (NFC-e) — opcional"
        description="Só precisa se for emitir cupom no balcão. O CSC é um código que você gera no site da SEFAZ do seu estado (ou pede ao contador)."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="csc-id" label="ID do CSC" placeholder="Ex.: 1" value={csc.id} onChange={(event) => csc.setId(event.target.value)} />
        <Input
          id="csc-token"
          type="password"
          label="Código CSC"
          autoComplete="off"
          value={csc.token}
          onChange={(event) => csc.setToken(event.target.value)}
        />
      </div>

      {csc.message && <p className={`text-sm ${csc.message.ok ? "text-green-700" : "text-red-700"}`}>{csc.message.text}</p>}

      <Button variant="secondary" disabled={!settings.providerAccount} loading={csc.isPending} onClick={csc.submit}>
        Salvar CSC
      </Button>
    </section>
  );
}
