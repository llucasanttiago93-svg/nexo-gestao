import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

interface StepCardProps {
  /** Número da etapa; sem número, é um bloco opcional. */
  number?: number;
  title: string;
  /** Uma frase dizendo para que serve a etapa (aparece aberta). */
  description: string;
  /** Resumo do que já foi feito (aparece fechada). */
  summary?: string;
  done?: boolean;
  badge?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

function StepMarker({ number, done }: { number?: number; done?: boolean }) {
  if (done) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
        <Check className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }
  if (number === undefined) return null;
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-gray-300 text-sm font-semibold text-gray-600">
      {number}
    </span>
  );
}

/** Etapa de um passo a passo: cabeçalho clicável que abre e fecha o conteúdo. */
export function StepCard({ number, title, description, summary, done, badge, open, onToggle, children }: StepCardProps) {
  return (
    <section
      className={`rounded-xl border bg-white shadow-sm ${open ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)]"}`}
    >
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left sm:p-5">
        <StepMarker number={number} done={done} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold text-[var(--color-text-primary)]">{title}</span>
            {badge && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{badge}</span>}
          </span>
          {!open && (summary || !done) && (
            <span className="mt-0.5 block truncate text-sm text-[var(--color-text-secondary)]">{summary ?? description}</span>
          )}
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-gray-400 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="space-y-5 border-t border-[var(--color-border)] p-4 sm:p-5">
          <p className="text-sm leading-6 text-[var(--color-text-secondary)]">{description}</p>
          {children}
        </div>
      )}
    </section>
  );
}
