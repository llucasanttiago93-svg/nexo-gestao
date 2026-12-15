import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { PackageFields } from "@/features/shipping/components/PackageFields";
import { BoxPicker } from "@/features/shipping/components/order-shipping/BoxPicker";
import { LabelDocumentNotice } from "@/features/shipping/components/order-shipping/LabelDocumentNotice";
import { ServiceOptions } from "@/features/shipping/components/order-shipping/ServiceOptions";
import { useCorreiosLabelForm } from "@/features/shipping/hooks/useCorreiosLabelForm";

interface CorreiosLabelModalProps {
  orderId: string;
  onClose: () => void;
}

/** Gera a etiqueta nos Correios (pré-postagem): o pedido ganha o código de rastreio. */
export function CorreiosLabelModal({ orderId, onClose }: CorreiosLabelModalProps) {
  const form = useCorreiosLabelForm(orderId, onClose);
  const error = form.loadError ?? form.quoteError ?? form.createError;

  return (
    <Modal open onClose={onClose} size="lg" title="Gerar etiqueta dos Correios" description="Confira a caixa, escolha o serviço e gere a etiqueta. O pedido ganha o código de rastreio.">
      {form.isLoading || !form.pack.size ? (
        form.loadError ? <InlineAlert message={form.loadError} /> : <div className="h-48 animate-pulse rounded-xl bg-slate-100" />
      ) : (
        <div className="space-y-5">
          <div>
            <BoxPicker boxes={form.pack.boxes} value={form.pack.boxId} onChange={form.pack.chooseBox} />
            <PackageFields idPrefix="label" size={form.pack.size} onChange={form.pack.changeSize} />
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              {form.pack.boxId
                ? "Sugerida pelos produtos do pedido. O peso já soma a caixa vazia: confira com o pacote pronto."
                : "Peso e medidas dos produtos do pedido, sem a embalagem: some o peso dela e confira com o pacote pronto."}
            </p>
          </div>

          <ServiceOptions services={form.services} value={form.serviceCode} onChange={form.setServiceCode} quotes={form.quotes} />

          <LabelDocumentNotice document={form.document} />

          {error && <InlineAlert message={error} />}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={form.runQuote} loading={form.isQuoting} disabled={form.isCreating}>
              Ver preço e prazo
            </Button>
            <Button onClick={form.submit} loading={form.isCreating} disabled={!form.serviceCode}>
              Gerar etiqueta
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
