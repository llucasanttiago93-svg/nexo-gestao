import { Link } from "react-router-dom";

import type { ImportResult } from "@/features/products/products.import.row";

/** Resultado da importação: quantos entraram, atualizaram e quais linhas falharam. */
export function ImportResultPanel({ result, onAgain }: { result: ImportResult; onAgain: () => void }) {
  return (
    <div className="space-y-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
      <p className="text-base font-semibold">Importação concluída</p>
      <p>
        {result.created} {result.created === 1 ? "produto novo cadastrado" : "produtos novos cadastrados"} e {result.updated}{" "}
        {result.updated === 1 ? "atualizado" : "atualizados"} (nos atualizados o estoque não muda: use "Ajustar estoque" ou a contagem).
      </p>
      {result.failed.length > 0 && (
        <div className="rounded-lg bg-white p-3 text-red-800">
          <p className="font-semibold">Não entraram ({result.failed.length}):</p>
          {result.failed.map((failure) => (
            <p key={failure.line}>Linha {failure.line}: {failure.message}</p>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Link to="/products" className="inline-flex h-10 items-center rounded-lg bg-green-700 px-4 font-semibold text-white">Ver produtos</Link>
        <button type="button" onClick={onAgain} className="h-10 rounded-lg border border-green-300 bg-white px-4 font-medium">Importar outra planilha</button>
      </div>
    </div>
  );
}
