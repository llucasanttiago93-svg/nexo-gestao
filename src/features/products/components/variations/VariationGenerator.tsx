import { Loader2, Plus, X } from "lucide-react";

import { useVariationGenerator } from "@/features/products/hooks/useVariationGenerator";

import type { Product } from "@/features/products/products.types";

const INPUT =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm";

interface VariationGeneratorProps {
  parent: Product;
  existing: Product[];
}

/** Digite os atributos (ex.: Cor: Azul, Preto) e crie todas as combinações de uma vez. */
export function VariationGenerator({ parent, existing }: VariationGeneratorProps) {
  const generator = useVariationGenerator(parent, existing);
  const count = generator.drafts.length;

  return (
    <div className="space-y-3 rounded-xl bg-slate-50 p-4">
      <p className="text-sm text-slate-600">
        Escreva o nome de cada atributo e os valores separados por vírgula.
      </p>

      {generator.rows.map((row, index) => (
        <div key={index} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[160px_1fr_auto]">
          <input
            value={row.name}
            onChange={(event) => generator.updateRow(index, { name: event.target.value })}
            placeholder="Atributo (ex.: Cor)"
            aria-label="Nome do atributo"
            className={`${INPUT} col-span-1`}
          />
          <input
            value={row.values}
            onChange={(event) => generator.updateRow(index, { values: event.target.value })}
            placeholder="Valores (ex.: Azul, Preto, Branco)"
            aria-label="Valores do atributo"
            className={`${INPUT} col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto`}
          />
          <button
            type="button"
            onClick={() => generator.removeRow(index)}
            aria-label="Remover atributo"
            className="col-start-2 row-start-1 flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-red-600 sm:col-start-auto sm:row-start-auto"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}

      {generator.canAddRow && (
        <button type="button" onClick={generator.addRow} className="inline-flex items-center gap-1 text-sm font-medium text-blue-600">
          <Plus className="h-4 w-4" />
          Adicionar atributo
        </button>
      )}

      {count > 0 && (
        <p className="text-xs text-slate-500">
          Novas: {generator.drafts.slice(0, 6).map((draft) => draft.sku).join(", ")}
          {count > 6 ? ` e mais ${count - 6}` : ""}
        </p>
      )}

      {generator.errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{generator.errorMessage}</p>}
      {generator.createdCount !== null && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {generator.createdCount} variação(ões) criada(s). Agora ajuste o preço e o estoque de cada uma, se precisar.
        </p>
      )}

      <button
        type="button"
        onClick={generator.submit}
        disabled={count === 0 || generator.isSubmitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-50 sm:w-auto"
      >
        {generator.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {count === 1 ? "Criar 1 variação" : `Criar ${count} variações`}
      </button>
    </div>
  );
}
