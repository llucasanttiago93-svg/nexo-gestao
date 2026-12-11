import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCreateInvoiceMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { useOrderInvoicePreviewQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { getErrorMessage } from "@/utils/errors";

import type { FiscalModel, SalePresence } from "@/features/fiscal/fiscal.types";

/** Janela "Emitir nota fiscal" do pedido: tipo de nota, prévia e criação. */
export function useIssueInvoice(orderId: string, open: boolean) {
  const navigate = useNavigate();
  const [model, setModel] = useState<FiscalModel>("nfe");
  const [presence, setPresence] = useState<SalePresence>("remote");
  const [marketplaceId, setMarketplaceId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const preview = useOrderInvoicePreviewQuery(open ? { orderId, model, presence, marketplaceId } : null);
  const create = useCreateInvoiceMutation();

  const submit = () => {
    setMessage(null);
    create
      .mutateAsync({ orderId, model, presence, marketplaceId })
      .then((document) => navigate(`/invoices/${document.id}`))
      .catch((error: unknown) => setMessage(getErrorMessage(error)));
  };

  return { model, setModel, presence, setPresence, marketplaceId, setMarketplaceId, preview, message, submit, isCreating: create.isPending };
}
