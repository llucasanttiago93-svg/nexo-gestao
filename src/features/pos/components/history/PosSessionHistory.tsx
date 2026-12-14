import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PosSessionDetails } from "@/features/pos/components/history/PosSessionDetails";
import { useRecentSessionsQuery } from "@/features/pos/hooks/pos.queries";
import { getSessionDifference } from "@/features/pos/pos.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosSession } from "@/features/pos/pos.types";

const dateTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";

function Difference({ session }: { session: PosSession }) {
  const { formatCurrency } = useSettings();
  const difference = getSessionDifference(session);
  if (session.status === "open") return <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">Aberto agora</span>;
  if (difference === null || difference === 0) return <span className="text-green-700">Bateu certinho</span>;
  return difference > 0 ? (
    <span className="text-amber-700">Sobrou {formatCurrency(difference)}</span>
  ) : (
    <span className="text-red-700">Faltou {formatCurrency(-difference)}</span>
  );
}

function SessionRow({ session }: { session: PosSession }) {
  const { formatCurrency } = useSettings();
  const [open, setOpen] = useState(false);
  const Icon = open ? ChevronDown : ChevronRight;

  return (
    <li className="border-b border-slate-100 last:border-0">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="grid w-full grid-cols-[20px_1fr] items-center gap-2 px-3 py-3 text-left text-sm hover:bg-slate-50 md:grid-cols-[20px_1.2fr_1.2fr_1fr_1fr_1fr_1.3fr]">
        <Icon className="h-4 w-4 text-slate-400" />
        <span className="font-medium text-slate-800">{dateTime(session.openedAt)}</span>
        <span className="hidden text-slate-600 md:block">{dateTime(session.closedAt)}</span>
        <span className="hidden text-slate-600 md:block">{formatCurrency(session.openingAmount)}</span>
        <span className="hidden text-slate-600 md:block">{session.expectedCash === null ? "—" : formatCurrency(session.expectedCash)}</span>
        <span className="hidden text-slate-600 md:block">{session.countedCash === null ? "—" : formatCurrency(session.countedCash)}</span>
        <span className="col-start-2 md:col-start-auto"><Difference session={session} /></span>
      </button>
      {open && (
        <div className="bg-slate-50 px-4 py-4 md:px-10">
          <PosSessionDetails session={session} />
        </div>
      )}
    </li>
  );
}

/** Lista dos últimos caixas, com a conferência do dinheiro de cada fechamento. */
export function PosSessionHistory() {
  const query = useRecentSessionsQuery(true);

  if (query.isLoading) return <p className="text-sm text-slate-500">Carregando os caixas...</p>;
  if (query.isError) return <ErrorPanel title="Não foi possível carregar os caixas" error={query.error} onRetry={() => void query.refetch()} />;
  if (!query.data?.length) {
    return <EmptyState title="Nenhum caixa ainda" description="Abra o caixa no PDV para começar a vender. Cada caixa fechado aparece aqui com a conferência do dinheiro." />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="hidden grid-cols-[20px_1.2fr_1.2fr_1fr_1fr_1fr_1.3fr] gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
        <span />
        <span>Aberto em</span>
        <span>Fechado em</span>
        <span>Troco inicial</span>
        <span>Deveria ter</span>
        <span>Contado</span>
        <span>Conferência</span>
      </div>
      <ul>
        {query.data.map((session) => (
          <SessionRow key={session.id} session={session} />
        ))}
      </ul>
    </div>
  );
}
