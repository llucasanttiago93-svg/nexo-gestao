import { FileArchive, Loader2 } from "lucide-react";

import type { BlingImport } from "@/features/bling-import/hooks/useBlingImport";

/** Área grande para escolher o .zip do backup do Bling. */
export function BlingImportUpload({ flow }: { flow: BlingImport }) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">1. Escolha o backup do Bling</h2>
        <p className="mt-1 text-sm text-slate-500">
          É o arquivo .zip que o Bling gera com tudo da sua conta (produtos, contatos, vendas, contas...). Envie do jeito que baixou, sem abrir.
        </p>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center hover:border-blue-400 hover:bg-blue-50">
        {flow.isReading ? <Loader2 className="h-8 w-8 animate-spin text-blue-600" /> : <FileArchive className="h-8 w-8 text-slate-400" />}
        <span className="text-sm font-semibold text-blue-700">
          {flow.isReading ? "Lendo o arquivo..." : flow.fileName ? "Escolher outro arquivo" : "Escolher o arquivo .zip do Bling"}
        </span>
        {flow.fileName && !flow.isReading && <span className="text-xs text-slate-500">{flow.fileName}</span>}
        <input
          type="file"
          accept=".zip,application/zip"
          className="sr-only"
          disabled={flow.isReading || flow.isRunning}
          onChange={(event) => { void flow.chooseFile(event.target.files?.[0]); event.target.value = ""; }}
        />
      </label>

      <p className="text-xs text-slate-500">Nada é gravado agora: primeiro o Nexo mostra o que encontrou e você confirma.</p>
      {flow.readError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{flow.readError}</p>}
    </section>
  );
}
