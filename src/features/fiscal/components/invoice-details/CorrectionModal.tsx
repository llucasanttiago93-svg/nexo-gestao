import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { useCorrectInvoice } from "@/features/fiscal/hooks/useCorrectInvoice";

import type { FiscalCorrection } from "@/features/fiscal/fiscal.types";

interface CorrectionModalProps {
  documentId: string;
  previous: FiscalCorrection[];
  onClose: () => void;
}

/** Carta de correção: só para erro que não muda valor, imposto, cliente nem data. */
export function CorrectionModal({ documentId, previous, onClose }: CorrectionModalProps) {
  const correction = useCorrectInvoice(documentId, previous, onClose);

  return (
    <Modal
      open
      onClose={onClose}
      title="Corrigir nota (carta de correção)"
      description="Serve para erro pequeno: descrição do produto, transporte, observações. Não corrige preço, quantidade, imposto, cliente nem data: nesses casos, cancele ou faça uma nota de devolução."
    >
      <div className="space-y-4">
        <label htmlFor="correction-text" className="block text-sm font-medium text-[var(--color-text-primary)]">
          O que está errado e como fica certo
        </label>
        <textarea
          id="correction-text"
          rows={5}
          value={correction.text}
          onChange={(event) => correction.setText(event.target.value)}
          placeholder="Ex.: Onde se lê 'Caixa azul', leia-se 'Caixa verde'."
          className="w-full rounded-lg border border-[var(--color-border)] p-3 text-sm"
        />
        {previous.length > 0 && (
          <p className="text-xs leading-5 text-[var(--color-text-muted)]">
            A carta nova substitui a anterior. Por isso o texto da última carta já está aqui: mantenha o que continua valendo e
            acrescente a nova correção.
          </p>
        )}

        {correction.message && <InlineAlert message={correction.message} />}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Voltar
          </Button>
          <Button loading={correction.isPending} disabled={!correction.isValid} onClick={correction.submit}>
            Enviar correção
          </Button>
        </div>
      </div>
    </Modal>
  );
}
