import { useId, useState, type ReactNode } from "react";

import { ChevronDown, Info } from "lucide-react";

interface LearnMoreProps {
  /** Texto do botão (padrão: "Saiba mais"). */
  label?: string;
  children: ReactNode;
  className?: string;
}

/** "Saiba mais" discreto: abre um texto curto explicando, e fecha de novo. */
export function LearnMore({ label = "Saiba mais", children, className = "" }: LearnMoreProps) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={id}
        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
        <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className="mt-2 space-y-1.5 rounded-lg bg-blue-50/60 p-3 text-sm leading-6 text-[var(--color-text-secondary)]">
          {children}
        </div>
      )}
    </div>
  );
}
