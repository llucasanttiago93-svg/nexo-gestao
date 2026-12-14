import { useState } from "react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";

import type { PosMovementType } from "@/features/pos/pos.types";

interface PosMovementModalProps {
  type: PosMovementType | null;
  error: string | null;
  isSaving: boolean;
  onSave: (amountText: string, reason: string) => void;
  onClose: () => void;
}

const TEXT = {
  withdrawal: {
    title: "Retirada de dinheiro (sangria)",
    description: "Tirar dinheiro da gaveta (ex.: levar ao banco, pagar um fornecedor). Fica registrado e entra na conferência do fechamento.",
    reason: "Motivo *",
    placeholder: "Ex.: depósito no banco",
    button: "Registrar retirada",
  },
  supply: {
    title: "Reforço de troco (suprimento)",
    description: "Colocar mais dinheiro na gaveta para ter troco. Entra na conferência do fechamento.",
    reason: "Motivo (opcional)",
    placeholder: "Ex.: troco do cofre",
    button: "Registrar reforço",
  },
};

function MovementFields({ type, error, isSaving, onSave, onClose }: PosMovementModalProps & { type: PosMovementType }) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const text = TEXT[type];

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(amount, reason);
      }}
    >
      <Input id="movement-amount" label="Valor (R$)" inputMode="decimal" placeholder="0,00" autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} />
      <Input id="movement-reason" label={text.reason} placeholder={text.placeholder} value={reason} onChange={(e) => setReason(e.target.value)} />
      {error && <InlineAlert message={error} />}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button type="submit" loading={isSaving}>{text.button}</Button>
      </div>
    </form>
  );
}

/** Retirada (sangria) ou reforço (suprimento) de dinheiro na gaveta. */
export function PosMovementModal(props: PosMovementModalProps) {
  const text = props.type ? TEXT[props.type] : null;
  return (
    <Modal open={Boolean(props.type)} onClose={props.onClose} title={text?.title ?? ""} description={text?.description}>
      {props.type && <MovementFields {...props} type={props.type} />}
    </Modal>
  );
}
