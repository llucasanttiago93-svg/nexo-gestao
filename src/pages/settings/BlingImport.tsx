import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { PageTitle } from "@/components/ui/PageTitle";
import { BlingImportProgress } from "@/features/bling-import/components/BlingImportProgress";
import { BlingImportSummary } from "@/features/bling-import/components/BlingImportSummary";
import { BlingImportUpload } from "@/features/bling-import/components/BlingImportUpload";
import { useBlingImport } from "@/features/bling-import/hooks/useBlingImport";

export function BlingImport() {
  const flow = useBlingImport();
  const started = flow.isRunning || Boolean(flow.result) || Boolean(flow.runError);

  return (
    <div className="space-y-5">
      <Link to="/settings" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)]">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Configurações
      </Link>
      <PageTitle
        title="Trazer seus dados do Bling"
        description="Envie o backup do Bling e o Nexo traz tudo de uma vez."
        learnMore="Produtos, clientes, fornecedores, vendas antigas, fiado, contas a pagar e compras. Pode importar de novo: nada se repete."
      />

      {!started && <BlingImportUpload flow={flow} />}
      {flow.plan && !started && <BlingImportSummary flow={flow} plan={flow.plan} />}
      {started && <BlingImportProgress flow={flow} />}
    </div>
  );
}
