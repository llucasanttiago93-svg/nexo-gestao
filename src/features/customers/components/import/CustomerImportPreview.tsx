import type { CustomerImportRow } from "@/features/customers/customers.import.rules";
import type { RowSelection } from "@/hooks/useRowSelection";

const PREVIEW_LIMIT = 300;

/** Clientes lidos da planilha, cada um com a caixinha para trazer ou não. */
export function CustomerImportPreview({ rows, selection }: { rows: CustomerImportRow[]; selection: RowSelection }) {
  const shown = rows.slice(0, PREVIEW_LIMIT);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="w-10 px-3 py-2"><span className="sr-only">Importar</span></th>
            <th className="px-3 py-2">Linha</th>
            <th className="px-3 py-2">Nome</th>
            <th className="px-3 py-2">CPF/CNPJ</th>
            <th className="px-3 py-2">Telefone</th>
            <th className="px-3 py-2">Cidade</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((row) => (
            <tr key={row.line} className={`border-t border-slate-100 ${selection.isSelected(row.line) ? "" : "opacity-50"}`}>
              <td className="px-3 py-2">
                <input type="checkbox" aria-label={`Importar ${row.data?.name ?? `linha ${row.line}`}`}
                  checked={selection.isSelected(row.line)} onChange={() => selection.toggle(row.line)} />
              </td>
              <td className="px-3 py-2 text-slate-500">{row.line}</td>
              <td className="px-3 py-2 font-medium text-slate-800">{row.data?.name}</td>
              <td className="px-3 py-2 text-slate-600">{row.data?.document || "—"}</td>
              <td className="px-3 py-2 text-slate-600">{row.data?.phone || "—"}</td>
              <td className="px-3 py-2 text-slate-600">{[row.data?.city, row.data?.state].filter(Boolean).join("/") || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="px-3 py-4 text-sm text-slate-500">Nenhum cliente com esse nome na planilha.</p>}
      {rows.length > PREVIEW_LIMIT && (
        <p className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500">Mostrando {PREVIEW_LIMIT} de {rows.length}. Use a busca para achar os outros.</p>
      )}
    </div>
  );
}
