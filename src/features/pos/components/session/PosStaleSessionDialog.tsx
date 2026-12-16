import Button from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

import type { PosStaleSession } from "@/features/pos/hooks/usePosStaleSession";

interface PosStaleSessionDialogProps {
  stale: PosStaleSession;
  /** Abre o fechamento do caixa; depois de fechar, aparece "Abrir o caixa" para o dia de hoje. */
  onCloseSession: () => void;
}

/** O caixa ficou aberto de um dia para o outro: fechar e abrir um novo, ou manter. */
export function PosStaleSessionDialog({ stale, onCloseSession }: PosStaleSessionDialogProps) {
  return (
    <Modal open={stale.ask} onClose={stale.dismiss} title={`O caixa está aberto desde ${stale.openedDay}`} size="sm">
      <p className="text-sm text-slate-600">
        O certo é fechar o caixa no fim de cada dia, conferindo o dinheiro da gaveta, e abrir um novo no dia seguinte.
        Assim as vendas de cada dia ficam separadas.
      </p>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={stale.keep}>Manter o caixa aberto</Button>
        <Button onClick={() => { stale.dismiss(); onCloseSession(); }}>Fechar e abrir um novo</Button>
      </div>
    </Modal>
  );
}
