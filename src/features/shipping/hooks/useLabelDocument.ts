import { useFiscalSettingsQuery, useOrderFiscalDocumentsQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { chooseLabelDocument, type LabelDocument } from "@/features/shipping/shipping.rules";

/** O que vai junto com a etiqueta do pedido: a NF-e ou a declaração de conteúdo. */
export function useLabelDocument(orderId: string): LabelDocument {
  const invoices = useOrderFiscalDocumentsQuery(orderId).data ?? [];
  const fiscal = useFiscalSettingsQuery().data;
  // Sem configuração fiscal salva não dá para saber o regime: não avisa.
  return chooseLabelDocument(invoices, fiscal?.id ? fiscal.taxRegime : null);
}
