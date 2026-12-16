import Button from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface PosClearConfirmProps {
  open: boolean;
  /** Número do pedido reaberto; null = venda nova. */
  orderNumber: number | null;
  onConfirm: () => void;
  onClose: () => void;
}

/** Confirmação antes de limpar a venda (nada some sem a pessoa confirmar). */
export function PosClearConfirm({ open, orderNumber, onConfirm, onClose }: PosClearConfirmProps) {
  const text = orderNumber
    ? `O pedido #${orderNumber} sai da tela sem as mudanças de agora e continua em aberto como estava.`
    : "Os produtos, o cliente e o pagamento desta venda saem da tela. Não dá para desfazer.";
  return (
    <Modal open={open} onClose={onClose} title={orderNumber ? "Sair do pedido sem salvar?" : "Limpar a venda?"} size="sm">
      <p className="text-sm text-slate-600">{text}</p>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>Voltar</Button>
        <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>{orderNumber ? "Sair sem salvar" : "Limpar venda"}</Button>
      </div>
    </Modal>
  );
}
