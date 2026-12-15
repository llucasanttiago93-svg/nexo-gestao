import { Link, useNavigate } from "react-router-dom";

import { QuoteStatusBadge } from "@/features/quotes/components/QuoteStatusBadge";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { Quote } from "@/features/quotes/quotes.types";

/** Lista de orçamentos: tabela no computador, cartões no celular. */
export function QuotesList({ quotes }: { quotes: Quote[] }) {
  const navigate = useNavigate();
  const { formatCurrency, formatDate } = useSettings();

  return (
    <>
      <ul className="space-y-3 md:hidden">
        {quotes.map((quote) => (
          <li key={quote.id}>
            <Link to={`/quotes/${quote.id}`} className="block space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm active:bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{quote.customerName}</p>
                  <p className="text-xs text-slate-500">#{quote.number} · {formatDate(quote.createdAt)}</p>
                </div>
                <p className="shrink-0 font-semibold text-slate-900">{formatCurrency(quote.total)}</p>
              </div>
              <QuoteStatusBadge quote={quote} />
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Nº</th>
              <th className="px-4 py-3 font-medium">Data</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Válido até</th>
              <th className="px-4 py-3 font-medium">Situação</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((quote) => (
              <tr key={quote.id} tabIndex={0} aria-label={`Abrir orçamento ${quote.number}`}
                onClick={() => navigate(`/quotes/${quote.id}`)} onKeyDown={(event) => event.key === "Enter" && navigate(`/quotes/${quote.id}`)}
                className="cursor-pointer border-t border-slate-100 transition hover:bg-slate-50 focus:bg-slate-50 focus:outline-none">
                <td className="px-4 py-3 font-semibold text-slate-900">#{quote.number}</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(quote.createdAt)}</td>
                <td className="px-4 py-3 text-slate-900">{quote.customerName}</td>
                <td className="px-4 py-3 text-slate-600">{quote.validUntil ? formatDate(quote.validUntil) : "—"}</td>
                <td className="px-4 py-3">
                  <QuoteStatusBadge quote={quote} />
                </td>
                <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatCurrency(quote.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
