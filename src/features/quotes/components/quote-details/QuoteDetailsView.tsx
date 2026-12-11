import { Link } from "react-router-dom";

import { QuoteStatusBadge } from "@/features/quotes/components/QuoteStatusBadge";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { QuoteDetails } from "@/features/quotes/quotes.types";

const CARD = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 print:border-0 print:shadow-none";

/** Orçamento para conferir, imprimir ou mandar ao cliente. */
export function QuoteDetailsView({ quote }: { quote: QuoteDetails }) {
  const { formatCurrency, formatDate } = useSettings();
  const totals = [
    { label: "Subtotal", value: quote.subtotal },
    { label: "Desconto", value: -quote.discount },
    { label: "Frete", value: quote.shipping },
  ];

  return (
    <div className="space-y-5">
      <section className={`${CARD} space-y-2`}>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-900">Orçamento #{quote.number}</h2>
          <QuoteStatusBadge quote={quote} />
        </div>
        <p className="text-sm text-slate-600">
          Cliente: <strong>{quote.customerName}</strong> · Feito em {formatDate(quote.createdAt)}
          {quote.validUntil ? ` · Válido até ${formatDate(quote.validUntil)}` : ""}
        </p>
        {quote.orderId && (
          <Link to={`/orders/${quote.orderId}`} className="text-sm font-medium text-blue-600 hover:underline print:hidden">
            Ver o pedido criado
          </Link>
        )}
      </section>

      <section className={`${CARD} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="py-2 font-medium">Produto</th>
              <th className="py-2 text-right font-medium">Qtd.</th>
              <th className="py-2 text-right font-medium">Preço</th>
              <th className="py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {quote.items.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="py-2 text-slate-900">
                  {item.productName}
                  {item.sku && <span className="block text-xs text-slate-500">Código {item.sku}</span>}
                </td>
                <td className="py-2 text-right">{item.quantity}</td>
                <td className="py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                <td className="py-2 text-right font-medium">{formatCurrency(item.totalPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto mt-4 max-w-xs space-y-1 text-sm">
          {totals.map((row) => (
            <div key={row.label} className="flex justify-between text-slate-600">
              <dt>{row.label}</dt>
              <dd>{formatCurrency(row.value)}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
            <dt>Total</dt>
            <dd>{formatCurrency(quote.total)}</dd>
          </div>
        </dl>
      </section>

      {quote.notes && (
        <section className={CARD}>
          <h3 className="text-sm font-semibold text-slate-900">Observações</h3>
          <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{quote.notes}</p>
        </section>
      )}
    </div>
  );
}
