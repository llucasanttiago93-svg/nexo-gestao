import { InvoiceStatusBadge } from "@/features/fiscal/components/InvoiceStatusBadge";
import { FISCAL_STATUS_HINTS } from "@/features/fiscal/fiscal.constants";
import { formatAccessKey, formatDateTime, getEnvironmentLabel } from "@/features/fiscal/fiscal.format";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

function Info({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs text-[var(--color-text-muted)]">{label}</dt>
      <dd className="mt-0.5 break-all text-sm font-medium text-[var(--color-text-primary)]">{value}</dd>
    </div>
  );
}

/** Situação da nota, o que ela significa e a resposta da SEFAZ. */
export function InvoiceStatusPanel({ document }: { document: FiscalDocument }) {
  const showReason = document.statusReason && document.status !== "authorized";

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <InvoiceStatusBadge document={document} />
        <span className="text-xs text-[var(--color-text-muted)]">{getEnvironmentLabel(document)}</span>
      </div>

      <p className="mt-3 text-sm leading-6 text-[var(--color-text-secondary)]">{FISCAL_STATUS_HINTS[document.status]}</p>

      {showReason && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm leading-6 text-amber-900">
          <span className="font-semibold">Resposta: </span>
          {document.statusReason}
          {document.statusCode ? ` (código ${document.statusCode})` : ""}
        </p>
      )}

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <Info label="Chave de acesso" value={formatAccessKey(document.accessKey)} />
        <Info label="Protocolo da SEFAZ" value={document.protocol} />
        <Info label="Autorizada em" value={formatDateTime(document.issuedAt)} />
        <Info label="Cancelada em" value={formatDateTime(document.cancelledAt)} />
        <Info label="Motivo do cancelamento" value={document.cancelReason} />
      </dl>
    </section>
  );
}
