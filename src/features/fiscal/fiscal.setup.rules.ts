import { getCertificateState } from "@/features/fiscal/fiscal.issuer.rules";
import { getCompanyProblems, getFiscalDataProblems } from "@/features/fiscal/fiscal.validation.rules";

import type { FiscalIssuer } from "@/features/fiscal/fiscal.draft.types";
import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Etapas da configuração da nota fiscal, na ordem em que a pessoa faz. */
export const SETUP_STEPS = ["company", "fiscal", "provider", "certificate", "test"] as const;

export type SetupStepId = (typeof SETUP_STEPS)[number];

export interface SetupProgress {
  done: Record<SetupStepId, boolean>;
  companyProblems: string[];
  fiscalProblems: string[];
  /** Primeira etapa ainda não feita (a última, se todas as outras estiverem prontas). */
  current: SetupStepId;
  doneCount: number;
}

/** Quais etapas estão prontas e qual é a próxima a fazer. */
export function getSetupProgress(settings: FiscalSettings, issuer: FiscalIssuer): SetupProgress {
  const companyProblems = getCompanyProblems(issuer);
  const fiscalProblems = getFiscalDataProblems(issuer);
  const certificate = getCertificateState(settings.certificateExpiresAt);

  const done: Record<SetupStepId, boolean> = {
    company: companyProblems.length === 0,
    fiscal: Boolean(settings.id) && fiscalProblems.length === 0,
    provider: Boolean(settings.providerAccount),
    certificate: certificate === "ok" || certificate === "expiring",
    test: settings.environment === "production",
  };

  return {
    done,
    companyProblems,
    fiscalProblems,
    current: SETUP_STEPS.find((step) => !done[step]) ?? "test",
    doneCount: SETUP_STEPS.filter((step) => done[step]).length,
  };
}

/** Etapa seguinte (ou nenhuma, depois da última). */
export function getNextSetupStep(step: SetupStepId): SetupStepId | null {
  return SETUP_STEPS[SETUP_STEPS.indexOf(step) + 1] ?? null;
}
