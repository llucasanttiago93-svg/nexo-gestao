import { useQuery } from "@tanstack/react-query";

import { fiscalQueryKeys } from "@/features/fiscal/hooks/fiscal.keys";
import { getFiscalAlerts } from "@/features/fiscal/services/fiscal-alerts.service";
import { getMonthClosing } from "@/features/fiscal/services/fiscal-closing.service";
import { getFiscalCorrections } from "@/features/fiscal/services/fiscal-corrections.service";
import { getReceiptReadiness } from "@/features/fiscal/services/fiscal-receipt.service";
import { getFiscalDocument, getFiscalDocuments, getOrderFiscalDocuments } from "@/features/fiscal/services/fiscal-documents.service";
import { previewOrderInvoice } from "@/features/fiscal/services/fiscal-draft.service";
import { getFiscalSettings } from "@/features/fiscal/services/fiscal-issuer.service";
import { getSetupProgressStatus } from "@/features/fiscal/services/fiscal-settings.service";
import { useCompanyProfileQuery } from "@/features/settings/hooks/settings.queries";

import type { FiscalDocumentsFilter, IssueFromOrderInput } from "@/features/fiscal/fiscal.inputs";

export function useFiscalSettingsQuery() {
  return useQuery({ queryKey: fiscalQueryKeys.settings(), queryFn: getFiscalSettings });
}

export function useFiscalAlertsQuery(enabled: boolean) {
  return useQuery({ queryKey: fiscalQueryKeys.alerts(), queryFn: getFiscalAlerts, enabled, staleTime: 5 * 60_000 });
}

export function useMonthClosingQuery(month: string) {
  return useQuery({ queryKey: fiscalQueryKeys.closing(month), queryFn: () => getMonthClosing(month), enabled: /^\d{4}-\d{2}$/.test(month) });
}

export function useReceiptReadinessQuery() {
  return useQuery({ queryKey: fiscalQueryKeys.receiptReady(), queryFn: getReceiptReadiness, staleTime: 5 * 60_000 });
}

/** Andamento da configuração; refaz a conta quando o perfil da empresa é salvo. */
export function useSetupStatusQuery() {
  const { dataUpdatedAt } = useCompanyProfileQuery();
  return useQuery({
    queryKey: fiscalQueryKeys.setup(dataUpdatedAt),
    queryFn: getSetupProgressStatus,
    placeholderData: (previous) => previous,
  });
}

export function useFiscalDocumentsQuery(filter: FiscalDocumentsFilter) {
  return useQuery({
    queryKey: fiscalQueryKeys.list(filter),
    queryFn: () => getFiscalDocuments(filter),
    placeholderData: (previous) => previous,
  });
}

/** Nota aberta; enquanto estiver "enviando", confere de novo a cada 15 segundos. */
export function useFiscalDocumentQuery(id: string | undefined) {
  return useQuery({
    queryKey: fiscalQueryKeys.detail(id ?? ""),
    queryFn: () => getFiscalDocument(id as string),
    enabled: Boolean(id),
    refetchInterval: (query) => (query.state.data?.status === "processing" ? 15_000 : false),
  });
}

export function useFiscalCorrectionsQuery(documentId: string, enabled: boolean) {
  return useQuery({
    queryKey: fiscalQueryKeys.corrections(documentId),
    queryFn: () => getFiscalCorrections(documentId),
    enabled,
  });
}

export function useOrderFiscalDocumentsQuery(orderId: string | undefined) {
  return useQuery({
    queryKey: fiscalQueryKeys.byOrder(orderId ?? ""),
    queryFn: () => getOrderFiscalDocuments(orderId as string),
    enabled: Boolean(orderId),
  });
}

export function useOrderInvoicePreviewQuery(input: IssueFromOrderInput | null) {
  return useQuery({
    queryKey: fiscalQueryKeys.preview(input ?? { orderId: "", model: "nfe", presence: "remote" }),
    queryFn: () => previewOrderInvoice(input as IssueFromOrderInput),
    enabled: Boolean(input),
    staleTime: 0,
  });
}
