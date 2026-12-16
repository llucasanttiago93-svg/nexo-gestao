import { Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PosLinePricingFields } from "@/features/pos/components/PosLinePricingFields";

import type { PosItemEditor } from "@/features/pos/hooks/usePosItemEditor";

/** Janela do item da venda: quantidade, valor unitário e desconto, ou tirar o item. */
export function PosItemEditModal({ editor }: { editor: PosItemEditor }) {
  const { item } = editor;
  return (
    <Modal open={Boolean(item)} onClose={editor.close} title={item?.productName ?? "Item"} description="Mude a quantidade, o valor ou o desconto deste item." size="sm">
      {item && (
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); editor.save(); }}>
          <PosLinePricingFields idPrefix="pos-item" productName={item.productName} quantity={editor.quantity} max={editor.stock}
            onQuantityChange={editor.setQuantity} pricing={editor.pricing} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="ghost" onClick={editor.remove} className="text-red-700 hover:bg-red-50">
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Tirar da venda
            </Button>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={editor.close} className="flex-1 sm:flex-none">Voltar</Button>
              <Button type="submit" className="flex-1 sm:flex-none">Salvar item</Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
