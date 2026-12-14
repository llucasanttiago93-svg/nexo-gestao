import { useState } from "react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";

import type { usePosQuickCustomer } from "@/features/pos/hooks/usePosQuickCustomer";

type QuickCustomer = ReturnType<typeof usePosQuickCustomer>;

function QuickFields({ quick }: { quick: QuickCustomer }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [document, setDocument] = useState("");

  return (
    <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); quick.save({ name, phone, document }); }}>
      <Input id="quick-name" label="Nome *" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      <Input id="quick-phone" label="Telefone / WhatsApp" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <Input id="quick-document" label="CPF (opcional, para a nota)" inputMode="numeric" value={document} onChange={(e) => setDocument(e.target.value)} />
      <p className="text-xs text-slate-500">O endereço e o resto dá para completar depois em Clientes.</p>
      {quick.error && <InlineAlert message={quick.error} />}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={quick.close}>Voltar</Button>
        <Button type="submit" loading={quick.isSaving}>Cadastrar e usar na venda</Button>
      </div>
    </form>
  );
}

/** Janela de cadastro rápido de cliente no caixa. */
export function PosQuickCustomerModal({ quick }: { quick: QuickCustomer }) {
  return (
    <Modal open={quick.open} onClose={quick.close} title="Novo cliente" description="Só o básico para a venda (ex.: fiado). Completa o cadastro depois." size="sm">
      {quick.open && <QuickFields quick={quick} />}
    </Modal>
  );
}
