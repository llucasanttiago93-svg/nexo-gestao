import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { useCancelInvoice } from "@/features/fiscal/hooks/useCancelInvoice";

interface CancelInvoiceModalProps {
  documentId: string;
  open: boolean;
  onClose: () => void;
}

export function CancelInvoiceModal({ documentId, open, onClose }: CancelInvoiceModalProps) {
  const cancel = useCancelInvoice(documentId, onClose);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cancelar nota fiscal"
      description="Só cancele se a mercadoria não saiu. Na maioria dos estados o prazo é de 24 horas depois da autorização. Passou disso, o caminho é uma nota de devolução."
    >
      <div className="space-y-4">
        <label htmlFor="cancel-reason" className="block text-sm font-medium text-[var(--color-text-primary)]">
          Motivo (vai para a SEFAZ, mínimo 15 letras)
        </label>
        <textarea
          id="cancel-reason"
          rows={3}
          value={cancel.reason}
          onChange={(event) => cancel.setReason(event.target.value)}
          placeholder="Ex.: Cliente desistiu da compra antes do envio"
          className="w-full rounded-lg border border-[var(--color-border)] p-3 text-sm"
        />

        {cancel.message && <InlineAlert message={cancel.message} />}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Voltar
          </Button>
          <Button variant="danger" loading={cancel.isPending} disabled={!cancel.isValid} onClick={cancel.submit}>
            Cancelar nota
          </Button>
        </div>
      </div>
    </Modal>
  );
}
