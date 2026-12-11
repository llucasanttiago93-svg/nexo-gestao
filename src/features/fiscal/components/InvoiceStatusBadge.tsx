import { Badge } from "@/components/ui/Badge";
import { getStatusLabel, getStatusVariant } from "@/features/fiscal/fiscal.format";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

export function InvoiceStatusBadge({ document }: { document: Pick<FiscalDocument, "status" | "environment"> }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Badge variant={getStatusVariant(document)}>{getStatusLabel(document)}</Badge>
      {document.environment === "homologation" && <Badge>Teste</Badge>}
    </span>
  );
}
