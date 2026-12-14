import { Link } from "react-router-dom";

import { PageTitle } from "@/components/ui/PageTitle";
import { PosSessionHistory } from "@/features/pos/components/history/PosSessionHistory";

export function PosSessions() {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PageTitle title="Caixas fechados" description="Confira cada caixa: quanto vendeu, retiradas e se o dinheiro da gaveta bateu." />
        <Link to="/pos" className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">
          Ir para o PDV
        </Link>
      </div>
      <PosSessionHistory />
    </div>
  );
}
