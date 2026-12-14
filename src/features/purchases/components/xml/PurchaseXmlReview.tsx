import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { usePurchaseXmlImport } from "@/features/purchases/hooks/usePurchaseXmlImport";

type XmlImport = ReturnType<typeof usePurchaseXmlImport>;

function ItemsTable({ xml }: { xml: XmlImport }) {
  const { formatCurrency } = useSettings();
  return (
    <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase text-slate-500">
          <tr><th className="px-3 py-2">Item da nota</th><th className="px-3 py-2 text-right">Qtd.</th><th className="px-3 py-2 text-right">Custo un.</th><th className="px-3 py-2">No Nexo</th></tr>
        </thead>
        <tbody>
          {xml.lines.map((line, index) => (
            <tr key={`${line.item.code}-${index}`} className="border-t border-slate-100">
              <td className="px-3 py-2">{line.item.name}<span className="block text-xs text-slate-500">{line.item.code}</span></td>
              <td className="px-3 py-2 text-right">{line.quantity}</td>
              <td className="px-3 py-2 text-right">{formatCurrency(line.item.unitCost)}</td>
              <td className="px-3 py-2">
                {line.product
                  ? <span className="text-green-700">{line.product.name} <span className="text-xs">({line.matchedBy === "barcode" ? "código de barras" : "código"})</span></span>
                  : <span className="text-blue-700">Produto novo (será cadastrado)</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Conferência da nota antes de preencher a compra. */
export function PurchaseXmlReview({ xml }: { xml: XmlImport }) {
  const invoice = xml.invoice;
  return (
    <Modal open={Boolean(invoice)} onClose={xml.cancel} title={invoice ? `Nota nº ${invoice.number}` : "Nota"} description="Confira os itens. Depois é só revisar e salvar a compra." size="lg">
      {invoice && (
        <div className="space-y-4">
          <p className="text-sm text-slate-700">
            Fornecedor: <strong>{invoice.supplier.tradeName || invoice.supplier.name}</strong>{" "}
            {xml.supplier ? <span className="text-green-700">(já cadastrado)</span> : <span className="text-blue-700">(será cadastrado)</span>}
            {invoice.dueDates.length > 0 && <> · {invoice.dueDates.length} {invoice.dueDates.length === 1 ? "parcela" : "parcelas"}</>}
          </p>
          <ItemsTable xml={xml} />
          {xml.newCount > 0 && (
            <label className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
              Preço de venda dos {xml.newCount} produtos novos: custo +
              <input type="number" min={0} value={xml.markup} onChange={(e) => xml.setMarkup(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-20 rounded-lg border border-slate-200 px-2 text-right" aria-label="Margem em %" />
              % <span className="text-xs text-slate-500">(dá para mudar depois em cada produto)</span>
            </label>
          )}
          {xml.fractional && <p className="text-sm text-amber-700">Alguma quantidade tinha fração (ex.: 2,5) e foi arredondada: o estoque conta unidades inteiras.</p>}
          {xml.error && <InlineAlert message={xml.error} />}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={xml.cancel}>Voltar</Button>
            <Button onClick={xml.confirm} loading={xml.isSaving}>Usar na compra</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
