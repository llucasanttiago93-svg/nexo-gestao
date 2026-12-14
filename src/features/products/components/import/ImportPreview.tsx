import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { ImportRow } from "@/features/products/products.import.row";
import type { RowSelection } from "@/hooks/useRowSelection";

const PREVIEW_LIMIT = 200;

/** Conferência linha a linha antes de importar: o que entra, o que tem aviso e o que tem erro. */
export function ImportPreview({ rows, selection }: { rows: ImportRow[]; selection: RowSelection }) {
  const { formatCurrency } = useSettings();
  const shown = [...rows].sort((a, b) => Number(Boolean(b.errors.length)) - Number(Boolean(a.errors.length))).slice(0, PREVIEW_LIMIT);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="w-10 px-3 py-2"><span className="sr-only">Importar</span></th>
            <th className="px-3 py-2">Linha</th>
            <th className="px-3 py-2">Produto</th>
            <th className="px-3 py-2">Código</th>
            <th className="px-3 py-2 text-right">Preço</th>
            <th className="px-3 py-2">Conferência</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((row) => (
            <tr key={row.line} className={`border-t border-slate-100 align-top ${row.data && !selection.isSelected(row.line) ? "opacity-50" : ""}`}>
              <td className="px-3 py-2">
                <input type="checkbox" aria-label={`Importar linha ${row.line}`} disabled={!row.data}
                  checked={Boolean(row.data) && selection.isSelected(row.line)} onChange={() => selection.toggle(row.line)} />
              </td>
              <td className="px-3 py-2 text-slate-500">{row.line}</td>
              <td className="px-3 py-2 text-slate-800">
                {row.data?.name ?? "—"}
                {row.categoryPath.length > 0 && <span className="block text-xs text-slate-500">{row.categoryPath.join(" › ")}</span>}
              </td>
              <td className="px-3 py-2 text-slate-600">{row.data?.sku || <span className="text-slate-400">automático</span>}</td>
              <td className="px-3 py-2 text-right text-slate-800">{row.data ? formatCurrency(row.data.price) : "—"}</td>
              <td className="px-3 py-2">
                {row.errors.map((message) => (
                  <p key={message} className="flex items-start gap-1 text-red-700"><XCircle className="mt-0.5 h-4 w-4 shrink-0" />{message}</p>
                ))}
                {row.warnings.map((message) => (
                  <p key={message} className="flex items-start gap-1 text-amber-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{message}</p>
                ))}
                {row.errors.length === 0 && row.warnings.length === 0 && (
                  <p className="flex items-center gap-1 text-green-700"><CheckCircle2 className="h-4 w-4" />Pronto</p>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > PREVIEW_LIMIT && (
        <p className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500">Mostrando {PREVIEW_LIMIT} de {rows.length} linhas (as com erro primeiro).</p>
      )}
    </div>
  );
}
