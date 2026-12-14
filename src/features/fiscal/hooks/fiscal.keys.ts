import type { FiscalDocumentsFilter, IssueFromOrderInput } from "@/features/fiscal/fiscal.inputs";

export const fiscalQueryKeys = {
  all: ["fiscal"] as const,
  settings: () => [...fiscalQueryKeys.all, "settings"] as const,
  receiptReady: () => [...fiscalQueryKeys.all, "receipt-ready"] as const,
  closing: (month: string) => [...fiscalQueryKeys.documents(), "closing", month] as const,
  alerts: () => [...fiscalQueryKeys.documents(), "alerts"] as const,
  setup: (profileVersion: number) => [...fiscalQueryKeys.all, "setup", profileVersion] as const,
  documents: () => [...fiscalQueryKeys.all, "documents"] as const,
  list: (filter: FiscalDocumentsFilter) => [...fiscalQueryKeys.documents(), "list", filter] as const,
  detail: (id: string) => [...fiscalQueryKeys.documents(), "detail", id] as const,
  corrections: (documentId: string) => [...fiscalQueryKeys.documents(), "corrections", documentId] as const,
  byOrder: (orderId: string) => [...fiscalQueryKeys.documents(), "order", orderId] as const,
  preview: (input: IssueFromOrderInput) => [...fiscalQueryKeys.all, "preview", input] as const,
};
