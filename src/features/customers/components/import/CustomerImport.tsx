import { FileSpreadsheet, Upload } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { SelectionToolbar } from "@/components/ui/SelectionToolbar";
import { CustomerImportPreview } from "@/features/customers/components/import/CustomerImportPreview";
import { useCustomerSheets } from "@/features/customers/hooks/useCustomerSheets";

type Sheets = ReturnType<typeof useCustomerSheets>;

function Result({ sheets }: { sheets: Sheets }) {
  const result = sheets.result;
  if (!result) return null;
  return (
    <div className="space-y-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
      <p className="text-base font-semibold">Importação concluída</p>
      <p>{result.created} novos e {result.updated} atualizados (pelo CPF/CNPJ).</p>
      {result.failed.length > 0 && (
        <div className="rounded-lg bg-white p-3 text-red-800">
          {result.failed.map((failure) => <p key={failure.line}>Linha {failure.line}: {failure.message}</p>)}
        </div>
      )}
      <div className="flex gap-2">
        <Link to="/customers" className="inline-flex h-10 items-center rounded-lg bg-green-700 px-4 font-semibold text-white">Ver clientes</Link>
        <button type="button" onClick={sheets.reset} className="h-10 rounded-lg border border-green-300 bg-white px-4 font-medium">Importar outra planilha</button>
      </div>
    </div>
  );
}

/** Importar clientes de planilha (exportação de contatos do Bling ou do Nexo). */
export function CustomerImport() {
  const sheets = useCustomerSheets();
  if (sheets.result) return <Result sheets={sheets} />;

  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
        A planilha precisa ter a coluna <strong>Nome</strong>. CPF/CNPJ, telefone, e-mail e endereço são opcionais.
        Cliente com CPF/CNPJ que já existe é <strong>atualizado</strong>; os outros viram clientes novos.
      </p>
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white p-8 text-center hover:border-blue-400 hover:bg-blue-50/40">
        <FileSpreadsheet className="h-8 w-8 text-slate-400" aria-hidden="true" />
        <span className="font-semibold text-slate-800">{sheets.rows ? sheets.fileName : "Escolher planilha (.csv)"}</span>
        <span className="text-xs text-slate-500">Clique aqui e escolha o arquivo no computador</span>
        <input type="file" accept=".csv,text/csv" className="sr-only" disabled={sheets.isImporting}
          onChange={(event) => { const file = event.target.files?.[0]; if (file) sheets.selectFile(file); event.target.value = ""; }} />
      </label>
      {sheets.readError && <InlineAlert message={sheets.readError} />}
      {sheets.rows && (
        <>
          <p className="text-sm text-slate-700">
            <strong className="text-green-700">{sheets.validCount} prontos</strong>
            {sheets.errorRows.length > 0 && <> · <strong className="text-red-700">{sheets.errorRows.length} com erro</strong> (não entram)</>}
            . Desmarque os que você não quer trazer.
          </p>
          <SelectionToolbar search={sheets.search} onSearch={sheets.setSearch} placeholder="Procurar na planilha (nome, CPF, telefone, cidade)..."
            selectedCount={sheets.selectedCount} totalCount={sheets.validCount} onSelectShown={sheets.selectShown} />
          <CustomerImportPreview rows={sheets.shownRows} selection={sheets.selection} />
          {sheets.errorRows.length > 0 && (
            <div className="max-h-48 overflow-y-auto rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {sheets.errorRows.slice(0, 100).map((row) => <p key={row.line}>Linha {row.line}: {row.errors.join(" ")}</p>)}
            </div>
          )}
          {sheets.importError && <InlineAlert message={sheets.importError} />}
          <div className="flex items-center justify-end gap-3">
            {sheets.isImporting && <span className="text-sm text-slate-500">Salvando {sheets.progress} de {sheets.selectedCount}...</span>}
            <Button onClick={sheets.start} loading={sheets.isImporting} disabled={sheets.selectedCount === 0}>
              <Upload className="h-4 w-4" /> Importar {sheets.selectedCount} {sheets.selectedCount === 1 ? "cliente" : "clientes"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
