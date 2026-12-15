import { AlertTriangle, FileCheck2, FileText } from "lucide-react";

import type { LabelDocument } from "@/features/shipping/shipping.rules";

/** Diz o que vai junto com a etiqueta: a NF-e do pedido ou a declaração de conteúdo. */
export function LabelDocumentNotice({ document }: { document: LabelDocument }) {
  if (document.kind === "invoice") {
    return (
      <p className="flex gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800">
        <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        A etiqueta vai ligada à nota fiscal{document.number ? ` nº ${document.number}` : ""} deste pedido.
      </p>
    );
  }

  if (document.needsInvoice) {
    return (
      <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          <strong>Este pedido ainda não tem nota fiscal.</strong> Sua empresa precisa emitir a nota antes de despachar a
          mercadoria. Feche esta janela, emita a nota no cartão “Nota fiscal” e volte aqui: a etiqueta sai ligada a ela.
          Se gerar agora, vai com declaração de conteúdo.
        </p>
      </div>
    );
  }

  return (
    <p className="flex gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
      <FileText className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      Sem nota fiscal: a etiqueta vai com a declaração de conteúdo (lista dos produtos e valores), que os Correios imprimem junto.
    </p>
  );
}
