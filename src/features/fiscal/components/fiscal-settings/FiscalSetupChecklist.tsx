import { CheckCircle2, Circle } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { getCertificateState } from "@/features/fiscal/fiscal.issuer.rules";
import { useIssuerChecklistQuery } from "@/features/fiscal/hooks/fiscal.queries";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

function Step({ done, title, children }: { done: boolean; title: string; children?: ReactNode }) {
  const Icon = done ? CheckCircle2 : Circle;
  return (
    <li className="flex gap-3">
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${done ? "text-green-600" : "text-gray-300"}`} aria-hidden="true" />
      <div className="text-sm">
        <p className="font-medium text-[var(--color-text-primary)]">{title}</p>
        {!done && children}
      </div>
    </li>
  );
}

/** Passo a passo do que falta para emitir a primeira nota. */
export function FiscalSetupChecklist({ settings }: { settings: FiscalSettings }) {
  const { data: problems = [] } = useIssuerChecklistQuery();
  const certificate = getCertificateState(settings.certificateExpiresAt);

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold text-[var(--color-text-primary)]">O que falta para emitir</h2>
      <ol className="mt-4 space-y-3">
        <Step done={problems.length === 0} title="1. Dados da empresa completos">
          <ul className="mt-1 list-disc pl-5 text-[var(--color-text-secondary)]">
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
          <Link to="/settings" className="mt-1 inline-block text-[var(--color-primary)]">
            Abrir Configurações
          </Link>
        </Step>
        <Step done={Boolean(settings.id)} title="2. Configuração fiscal salva (abaixo)" />
        <Step done={Boolean(settings.providerAccount)} title="3. Provedor de nota fiscal conectado" />
        <Step done={certificate === "ok" || certificate === "expiring"} title="4. Certificado digital enviado e em dia" />
        <Step done={settings.environment === "production"} title="5. Testar e depois mudar para notas de verdade">
          <p className="mt-1 text-[var(--color-text-secondary)]">
            Emita algumas notas de teste (não valem como nota de verdade). Quando der certo, mude o ambiente para &quot;Notas de verdade&quot;.
          </p>
        </Step>
      </ol>
    </section>
  );
}
