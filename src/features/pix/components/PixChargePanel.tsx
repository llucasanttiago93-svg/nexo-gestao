import { Check, Copy, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import { QrCode } from "@/components/ui/QrCode";
import { usePixCharge, type PixChargeOptions } from "@/features/pix/hooks/usePixCharge";
import { useSettings } from "@/features/settings/hooks/useSettings";

const LINK_CLASS =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50";

/** Código PIX copia e cola com o valor, pronto para copiar ou mandar pelo WhatsApp. */
export function PixChargePanel(props: PixChargeOptions) {
  const pix = usePixCharge(props);
  const { formatCurrency } = useSettings();

  if (pix.isLoading) return <p className="text-sm text-slate-500">Preparando o PIX...</p>;

  if (!pix.payload) {
    return (
      <div className="space-y-2 text-sm text-slate-600">
        <p>Para cobrar por PIX, cadastre primeiro a chave PIX da sua empresa.</p>
        <Link to="/settings" className="font-medium text-[var(--color-primary)]">
          Ir para Configurações e cadastrar a chave
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        Valor: <strong className="text-slate-900">{formatCurrency(props.amount)}</strong>. O cliente aponta a câmera do app
        do banco para o QR Code, ou cola o código abaixo na opção "PIX copia e cola".
      </p>
      <div className="flex justify-center">
        <QrCode value={pix.payload} label="QR Code do PIX" />
      </div>
      <textarea
        readOnly
        value={pix.payload}
        rows={4}
        onFocus={(event) => event.currentTarget.select()}
        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs break-all text-slate-800"
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void pix.copy()}>
          {pix.copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {pix.copied ? "Código copiado" : "Copiar código"}
        </Button>
        {pix.whatsappUrl && (
          <a href={pix.whatsappUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Enviar pelo WhatsApp
          </a>
        )}
      </div>
      <p className="text-xs leading-5 text-slate-500">
        Confira no app do seu banco se o pagamento caiu antes de dar baixa no sistema.
      </p>
    </div>
  );
}
