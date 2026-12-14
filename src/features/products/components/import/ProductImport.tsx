import { FileSpreadsheet, Upload } from "lucide-react";

import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { SelectionToolbar } from "@/components/ui/SelectionToolbar";
import { ImportPreview } from "@/features/products/components/import/ImportPreview";
import { ImportResultPanel } from "@/features/products/components/import/ImportResultPanel";
import { useProductImport } from "@/features/products/hooks/useProductImport";
import { useProductSheets } from "@/features/products/hooks/useProductSheets";

/** Importar produtos de planilha (modelo do Nexo ou exportação do Bling), com conferência antes de salvar. */
export function ProductImport() {
  const flow = useProductImport();
  const sheets = useProductSheets();

  if (flow.result) return <ImportResultPanel result={flow.result} onAgain={flow.reset} />;

  return (
    <div className="space-y-4">
      <ol className="list-decimal space-y-1 rounded-xl border border-slate-200 bg-white p-4 pl-8 text-sm text-slate-700">
        <li>Use a planilha exportada do Bling (Produtos › Exportar › CSV) ou <button type="button" onClick={sheets.downloadTemplate} className="font-medium text-blue-700 underline">baixe o modelo do Nexo</button>.</li>
        <li>Precisa ter pelo menos as colunas <strong>Descrição</strong> e <strong>Preço</strong>. Código, estoque, NCM, categoria e as outras são opcionais.</li>
        <li>Produto com código que já existe é <strong>atualizado</strong> (o estoque dele não muda). Código novo vira produto novo.</li>
      </ol>

      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white p-8 text-center hover:border-blue-400 hover:bg-blue-50/40">
        <FileSpreadsheet className="h-8 w-8 text-slate-400" aria-hidden="true" />
        <span className="font-semibold text-slate-800">{flow.sheet ? flow.sheet.fileName : "Escolher planilha (.csv)"}</span>
        <span className="text-xs text-slate-500">{flow.sheet ? "Clique para trocar o arquivo" : "Clique aqui e escolha o arquivo no computador"}</span>
        <input type="file" accept=".csv,text/csv" className="sr-only" disabled={flow.isImporting}
          onChange={(event) => { const file = event.target.files?.[0]; if (file) flow.selectFile(file); event.target.value = ""; }} />
      </label>

      {flow.readError && <InlineAlert message={flow.readError} />}
      {flow.sheet && flow.sheet.missingColumns.length > 0 && (
        <InlineAlert message={`A planilha não tem a coluna: ${flow.sheet.missingColumns.join(" e ")}. Confira o cabeçalho (primeira linha).`} />
      )}

      {flow.sheet && flow.sheet.missingColumns.length === 0 && (
        <>
          <p className="text-sm text-slate-700">
            <strong className="text-green-700">{flow.validCount} prontos para importar</strong>
            {flow.errorCount > 0 && <> · <strong className="text-red-700">{flow.errorCount} com erro</strong> (não entram; corrija na planilha e importe de novo)</>}
            . Desmarque os que você não quer trazer.
          </p>
          <SelectionToolbar search={flow.search} onSearch={flow.setSearch} placeholder="Procurar na planilha (nome, código, categoria)..."
            selectedCount={flow.selectedCount} totalCount={flow.validCount} onSelectShown={flow.selectShown} />
          <ImportPreview rows={flow.shownRows} selection={flow.selection} />
          {flow.importError && <InlineAlert message={flow.importError} />}
          <div className="flex items-center justify-end gap-3">
            {flow.isImporting && <span className="text-sm text-slate-500">Salvando {flow.progress} de {flow.selectedCount}...</span>}
            <Button onClick={flow.start} loading={flow.isImporting} disabled={flow.selectedCount === 0}>
              <Upload className="h-4 w-4" /> Importar {flow.selectedCount} {flow.selectedCount === 1 ? "produto" : "produtos"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
