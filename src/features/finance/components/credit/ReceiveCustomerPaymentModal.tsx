import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { useReceiveCustomerPayment } from "@/features/finance/hooks/useReceiveCustomerPayment";
import { PAYMENT_METHOD_OPTIONS } from "@/features/orders/orders.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

interface ReceiveCustomerPaymentModalProps {
  customerId: string;
  customerName: string;
  /** Quanto o cliente deve hoje. */
  open: number;
  onClose: () => void;
}

const FIELD = "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm";

/** O cliente pagou: quita o fiado e as parcelas da mais antiga para a mais nova; a sobra vira crédito. */
export function ReceiveCustomerPaymentModal({ customerId, customerName, open, onClose }: ReceiveCustomerPaymentModalProps) {
  const { formatCurrency } = useSettings();
  const form = useReceiveCustomerPayment(customerId, open);

  return (
    <Modal open onClose={onClose} title={`Receber de ${customerName}`}
      description={open > 0 ? `Deve hoje ${formatCurrency(open)}. O valor quita primeiro o que vence antes.` : "Não deve nada: o valor fica de crédito para as próximas compras."}>
      {form.result ? (
        <div className="space-y-3 text-sm">
          <p>Pagamento registrado: {formatCurrency(form.result.applied)} abatido do que devia.</p>
          {form.result.creditAdded > 0 && <p className="font-medium text-emerald-700">{formatCurrency(form.result.creditAdded)} ficou de crédito. Crédito total: {formatCurrency(form.result.creditBalance)}.</p>}
          <Button className="w-full" onClick={onClose}>Fechar</Button>
        </div>
      ) : (
        <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); form.submit(); }}>
          <label className="block text-sm font-medium">
            Quanto o cliente pagou (R$)
            <div className="flex gap-2">
              <input autoFocus inputMode="decimal" className={FIELD} placeholder="Ex.: 70,00" value={form.amountText} onChange={(e) => form.setAmountText(e.target.value)} />
              {open > 0 && <button type="button" onClick={form.fillOpen} className="mt-1 shrink-0 rounded-lg border border-slate-200 px-3 text-xs font-medium hover:bg-slate-50">Tudo ({formatCurrency(open)})</button>}
            </div>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-sm font-medium">
              Como pagou
              <select className={FIELD} value={form.paymentMethod} onChange={(e) => form.setPaymentMethod(e.target.value)}>
                {PAYMENT_METHOD_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Entrou na conta
              <select className={FIELD} value={form.accountId} onChange={(e) => form.setAccountId(e.target.value)}>
                {form.accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
              </select>
            </label>
          </div>
          {form.preview && (
            <p className="rounded-lg bg-slate-50 p-3 text-sm">
              Abate {formatCurrency(form.preview.applied)} do que deve
              {form.preview.stillOpen > 0 && `; continua devendo ${formatCurrency(form.preview.stillOpen)}`}
              {form.preview.credit > 0 && <>; <strong className="text-emerald-700">{formatCurrency(form.preview.credit)} fica de crédito</strong> para as próximas compras</>}.
            </p>
          )}
          {form.error && <InlineAlert message={form.error} />}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1" loading={form.isSaving} disabled={!form.preview}>Registrar pagamento</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
