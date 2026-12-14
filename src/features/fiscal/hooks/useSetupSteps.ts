import { useState } from "react";

import { getNextSetupStep, type SetupStepId } from "@/features/fiscal/fiscal.setup.rules";

/**
 * Qual etapa da configuração está aberta. Começa na primeira que falta;
 * ao terminar uma etapa, abre a seguinte.
 */
export function useSetupSteps(current: SetupStepId | undefined) {
  const [chosen, setChosen] = useState<SetupStepId | null | undefined>(undefined);
  const open = chosen === undefined ? (current ?? null) : chosen;

  const toggle = (step: SetupStepId) => setChosen(open === step ? null : step);
  const finish = (step: SetupStepId) => setChosen(getNextSetupStep(step));

  return { open, toggle, finish };
}
