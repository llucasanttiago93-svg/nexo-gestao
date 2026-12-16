import { LockOpen } from "lucide-react";
import { useState } from "react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { InlineAlert } from "@/components/ui/InlineAlert";

interface PosOpenSessionProps {
  error: string | null;
  isSaving: boolean;
  onOpen: (amountText: string) => void;
}

/** Antes de vender: abrir o caixa dizendo quanto de troco tem na gaveta. */
export function PosOpenSession({ error, isSaving, onOpen }: PosOpenSessionProps) {
  const [amount, setAmount] = useState("");

  return (
    <section className="mx-auto max-w-md space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-50 text-green-700">
          <LockOpen className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-slate-900">Abrir o caixa</h2>
          <p className="text-sm text-slate-500">Comece o dia abrindo o caixa. No fim do dia, feche para conferir.</p>
        </div>
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          onOpen(amount);
        }}
      >
        <Input
          id="opening-amount"
          label="Troco inicial na gaveta (R$)"
          inputMode="decimal"
          placeholder="Sem troco"
          helperText="Sem dinheiro na gaveta? Deixe vazio. Se tiver, conte e digite: no fechamento o sistema confere se bate."
          value={amount}
          autoFocus
          onChange={(event) => setAmount(event.target.value)}
        />
        {error && <InlineAlert message={error} />}
        <Button type="submit" size="lg" className="w-full" loading={isSaving}>
          Abrir caixa e começar a vender
        </Button>
      </form>
    </section>
  );
}
