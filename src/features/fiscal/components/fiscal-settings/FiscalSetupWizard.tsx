import type { ReactNode } from "react";

import { StepCard } from "@/components/ui/StepCard";
import { CertificateStep } from "@/features/fiscal/components/fiscal-settings/CertificateStep";
import { FiscalSettingsForm } from "@/features/fiscal/components/fiscal-settings/FiscalSettingsForm";
import { ProviderStep } from "@/features/fiscal/components/fiscal-settings/ProviderStep";
import { SetupStepFooter } from "@/features/fiscal/components/fiscal-settings/SetupStepFooter";
import { StepProblems } from "@/features/fiscal/components/fiscal-settings/StepProblems";
import { TestStep } from "@/features/fiscal/components/fiscal-settings/TestStep";
import { SETUP_STEPS, type SetupStepId } from "@/features/fiscal/fiscal.setup.rules";
import { getSetupSummaries, SETUP_STEP_TEXT } from "@/features/fiscal/fiscal.setup.format";
import { useSetupStatusQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { useSetupSteps } from "@/features/fiscal/hooks/useSetupSteps";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

interface FiscalSetupWizardProps {
  settings: FiscalSettings;
  /** Formulário do perfil da empresa (vem da feature de configurações). */
  companyForm: ReactNode;
}

function ProgressBar({ done, total }: { done: number; total: number }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-[var(--color-text-primary)]">
        {done === total ? "Tudo pronto: a nota fiscal está configurada." : `${done} de ${total} etapas prontas`}
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div className="h-full rounded-full bg-green-600 transition-all" style={{ width: `${(done / total) * 100}%` }} />
      </div>
    </div>
  );
}

/** Passo a passo da configuração da nota fiscal: uma etapa aberta por vez, na ordem. */
export function FiscalSetupWizard({ settings, companyForm }: FiscalSetupWizardProps) {
  const { data: status } = useSetupStatusQuery();
  const steps = useSetupSteps(status?.progress.current);

  if (!status) return <div className="h-64 animate-pulse rounded-xl bg-white" />;

  const { progress } = status;
  const summaries = getSetupSummaries(settings, status.issuer);

  const content: Record<SetupStepId, ReactNode> = {
    company: (
      <>
        <StepProblems problems={progress.companyProblems} />
        {companyForm}
      </>
    ),
    fiscal: (
      <>
        <StepProblems problems={progress.fiscalProblems} />
        <FiscalSettingsForm part="data" submitLabel="Salvar e continuar" onSaved={() => steps.finish("fiscal")} />
      </>
    ),
    provider: <ProviderStep settings={settings} onDone={() => steps.finish("provider")} />,
    certificate: <CertificateStep settings={settings} onDone={() => steps.finish("certificate")} />,
    test: <TestStep settings={settings} />,
  };

  return (
    <div className="space-y-3">
      <ProgressBar done={progress.doneCount} total={SETUP_STEPS.length} />
      {SETUP_STEPS.map((step, index) => (
        <StepCard
          key={step}
          number={index + 1}
          title={SETUP_STEP_TEXT[step].title}
          description={SETUP_STEP_TEXT[step].description}
          summary={progress.done[step] ? summaries[step] : undefined}
          done={progress.done[step]}
          open={steps.open === step}
          onToggle={() => steps.toggle(step)}
        >
          {content[step]}
          {step !== "test" && (
            <SetupStepFooter done={progress.done[step]} nextNumber={index + 2} onNext={() => steps.finish(step)} />
          )}
        </StepCard>
      ))}
    </div>
  );
}
