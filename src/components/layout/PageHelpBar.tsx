import { useId, useState } from "react";

import { ChevronDown, Info } from "lucide-react";

import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

interface PageHelpBarProps {
  currentPage: string;
  /** Parágrafos curtos explicando a tela; sem eles, só o caminho aparece. */
  help?: string[];
}

/** Caminho da página e, à direita, "Como funciona esta tela" (abre uma explicação curta). */
export function PageHelpBar({ currentPage, help }: PageHelpBarProps) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between gap-3">
        <Breadcrumbs currentPage={currentPage} />
        {help && help.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={id}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline sm:text-sm"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
            Como funciona esta tela
            <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        )}
      </div>
      {open && help && (
        <div id={id} className="mt-3 space-y-2 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-sm leading-6 text-[var(--color-text-secondary)]">
          {help.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      )}
    </div>
  );
}
