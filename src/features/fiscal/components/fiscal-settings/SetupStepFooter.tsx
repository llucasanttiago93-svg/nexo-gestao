import { ArrowRight, CheckCircle2 } from "lucide-react";

import Button from "@/components/ui/Button";

interface SetupStepFooterProps {
  done: boolean;
  /** Número da próxima etapa; sem ele, não mostra o botão. */
  nextNumber?: number;
  onNext: () => void;
}

/** Fim de uma etapa pronta: avisa que está feita e leva para a próxima. */
export function SetupStepFooter({ done, nextNumber, onNext }: SetupStepFooterProps) {
  if (!done) return null;

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-green-50 p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-2 text-sm font-medium text-green-800">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        Esta etapa está pronta.
      </p>
      {nextNumber && (
        <Button size="sm" onClick={onNext}>
          Ir para a etapa {nextNumber}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
