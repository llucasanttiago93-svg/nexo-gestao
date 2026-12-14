import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useNfceCsc } from "@/features/fiscal/hooks/useCertificateUpload";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Código CSC: só para quem vai emitir cupom (NFC-e) no balcão. */
export function NfceCscSettings({ settings }: { settings: FiscalSettings }) {
  const csc = useNfceCsc(settings.nfceCscId);

  return (
    <div className="space-y-5">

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
      {!settings.providerAccount && <p className="text-xs text-gray-500">Faça antes a etapa 3 (conectar a empresa de nota fiscal).</p>}
    </div>
  );
}
