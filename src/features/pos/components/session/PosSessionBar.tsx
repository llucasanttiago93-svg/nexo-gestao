import { ArrowDownToLine, ArrowUpFromLine, Lock } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosSession, PosSessionSummary } from "@/features/pos/pos.types";

interface PosSessionBarProps {
  session: PosSession;
  summary: PosSessionSummary | null;
  /** Caixa aberto desde outro dia ("ontem", "14/12"); null = aberto hoje. */
  staleDay: string | null;
  onWithdrawal: () => void;
  onSupply: () => void;
  onClose: () => void;
}

const BASE = "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium xl:h-8 xl:px-2.5";
const BUTTON = `${BASE} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`;
// Cores próprias, sem misturar com as do BUTTON (senão o fundo branco ganha e o texto branco some).
const CLOSE_BUTTON = `${BASE} border-slate-900 bg-slate-900 text-white hover:bg-slate-800`;

/** Faixa do caixa aberto: desde quando, quanto vendeu e as ações do caixa. */
export function PosSessionBar({ session, summary, staleDay, onWithdrawal, onSupply, onClose }: PosSessionBarProps) {
  const { formatCurrency } = useSettings();
  const since = new Date(session.openedAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

  return (
    <div className={`flex flex-col gap-3 rounded-xl border px-4 py-3 ${staleDay ? "border-amber-300 bg-amber-50" : "border-green-200 bg-green-50/60"} sm:flex-row sm:items-center sm:justify-between xl:py-2`}>
      <p className="min-w-0 text-sm text-green-900">
        <span className="hidden text-base font-bold text-slate-900 xl:inline">PDV · </span>
        <span className="font-semibold">Caixa aberto</span> desde {since}
        {staleDay && <span className="font-semibold text-amber-800"> (de {staleDay}: feche no fim do dia)</span>}
        {summary && (
          <span className="text-green-800">
            {" "}· {summary.salesCount} {summary.salesCount === 1 ? "venda" : "vendas"} · {formatCurrency(summary.salesTotal)}
          </span>
        )}
      </p>
      <div className="flex shrink-0 flex-wrap gap-2">
        <button type="button" onClick={onSupply} className={BUTTON} title="Colocar mais troco na gaveta">
          <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
          Reforço de troco
        </button>
        <button type="button" onClick={onWithdrawal} className={BUTTON} title="Tirar dinheiro da gaveta (sangria)">
          <ArrowUpFromLine className="h-4 w-4" aria-hidden="true" />
          Retirada (sangria)
        </button>
        <button type="button" onClick={onClose} className={CLOSE_BUTTON}>
          <Lock className="h-4 w-4" aria-hidden="true" />
          Fechar caixa
        </button>
      </div>
    </div>
  );
}
