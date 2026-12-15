import { useId, useState, type ReactNode } from "react";

import { Info } from "lucide-react";

interface LearnMoreProps {
  /** Texto do botão (padrão: "Saiba mais"). */
  label?: string;
  /** Complemento curto: até duas frases. */
  children: ReactNode;
  className?: string;
}

/** "Saiba mais" discreto (pequeno e cinza): abre um complemento curto e fecha de novo. */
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
        className="inline-flex items-center gap-1 text-[11px] text-slate-400 transition hover:text-slate-600"
      >
        <Info className="h-3 w-3" aria-hidden="true" />
        {open ? "Fechar" : label}
      </button>
      {open && (
        <p id={id} className="mt-1 text-xs leading-5 text-slate-500">
          {children}
        </p>
      )}
    </div>
  );
}
