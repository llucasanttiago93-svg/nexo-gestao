import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { fiscalQueryKeys } from "@/features/fiscal/hooks/fiscal.keys";
import { sendCorrection } from "@/features/fiscal/services/fiscal-corrections.service";
import { addFiscalMarketplace, removeFiscalMarketplace } from "@/features/fiscal/services/fiscal-marketplaces.service";
import { issueReceiptForOrder } from "@/features/fiscal/services/fiscal-receipt.service";
import {
  cancelInvoice,
  createInvoiceFromOrder,
  deleteInvoiceDraft,
  rebuildInvoice,
  refreshInvoice,
  sendInvoice,
} from "@/features/fiscal/services/fiscal-documents.service";
import {
  connectProvider,
  saveFiscalSettings,
  saveNfceCsc,
  syncIssuerWithProvider,
  uploadCertificate,
} from "@/features/fiscal/services/fiscal-settings.service";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

/** Depois de qualquer mudança fiscal, recarrega tudo do módulo (é pouca coisa). */
const invalidateFiscal = () => queryClient.invalidateQueries({ queryKey: fiscalQueryKeys.all });

export function useSaveFiscalSettingsMutation() {
  return useMutation({ mutationFn: saveFiscalSettings, onSuccess: invalidateFiscal });
}

export function useConnectProviderMutation() {
  return useMutation({ mutationFn: connectProvider, onSuccess: invalidateFiscal });
}

export function useSyncIssuerMutation() {
  return useMutation({ mutationFn: syncIssuerWithProvider, onSuccess: invalidateFiscal });
}

export function useUploadCertificateMutation() {
  return useMutation({ mutationFn: uploadCertificate, onSuccess: invalidateFiscal });
}

export function useSaveNfceCscMutation() {
  return useMutation({ mutationFn: saveNfceCsc, onSuccess: invalidateFiscal });
}

export function useCreateInvoiceMutation() {
  return useMutation({ mutationFn: createInvoiceFromOrder, onSuccess: invalidateFiscal });
}

export function useRebuildInvoiceMutation() {
  return useMutation({ mutationFn: (document: FiscalDocument) => rebuildInvoice(document), onSuccess: invalidateFiscal });
}

/** Envio: mesmo com erro a nota pode ter mudado de situação, então recarrega sempre. */
export function useSendInvoiceMutation() {
  return useMutation({ mutationFn: (document: FiscalDocument) => sendInvoice(document), onSettled: invalidateFiscal });
}

export function useRefreshInvoiceMutation() {
  return useMutation({ mutationFn: refreshInvoice, onSettled: invalidateFiscal });
}

export function useCancelInvoiceMutation() {
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => cancelInvoice(id, reason),
    onSettled: invalidateFiscal,
  });
}

export function useAddMarketplaceMutation() {
  return useMutation({ mutationFn: addFiscalMarketplace, onSuccess: invalidateFiscal });
}

export function useRemoveMarketplaceMutation() {
  return useMutation({ mutationFn: removeFiscalMarketplace, onSuccess: invalidateFiscal });
}

export function useIssueReceiptMutation() {
  return useMutation({ mutationFn: issueReceiptForOrder, onSettled: invalidateFiscal });
}

export function useSendCorrectionMutation() {
  return useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) => sendCorrection(id, text),
    onSettled: invalidateFiscal,
  });
}

export function useDeleteInvoiceDraftMutation() {
  return useMutation({ mutationFn: (document: FiscalDocument) => deleteInvoiceDraft(document), onSuccess: invalidateFiscal });
}
