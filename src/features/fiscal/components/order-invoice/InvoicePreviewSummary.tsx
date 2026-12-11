import { AlertTriangle, CheckCircle2, Info } from "lucide-react";

import { getNextNumber } from "@/features/fiscal/fiscal.issuer.rules";
import { formatCurrency, getModelLabel } from "@/features/fiscal/fiscal.format";

import type { OrderInvoicePreview } from "@/features/fiscal/fiscal.draft.types";

/** O que vai acontecer e o que falta corrigir antes de criar a nota. */
export function InvoicePreviewSummary({ preview }: { preview: OrderInvoicePreview }) {
  const { settings, input, draft, problems, warnings } = preview;
  const production = settings.environment === "production";

  return (
    <div className="space-y-3 text-sm">
      <p className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-[var(--color-text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {production
          ? `Nota de verdade: ${getModelLabel(input.model)} nº ${getNextNumber(settings, input.model)} (aproximado), total ${formatCurrency(draft.total)}.`
          : `Ambiente de teste: a nota não tem valor fiscal e não é cobrada. Total ${formatCurrency(draft.total)}.`}
      </p>

      {problems.length > 0 ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-800">
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            Corrija antes de emitir:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="flex items-center gap-2 text-green-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Tudo certo para criar a nota.
        </p>
      )}

      {warnings.map((warning) => (
        <p key={warning} className="rounded-lg bg-amber-50 p-3 text-amber-900">
          {warning}
        </p>
      ))}
    </div>
  );
}
