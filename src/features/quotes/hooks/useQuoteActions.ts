import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useChangeQuoteStatusMutation, useConvertQuoteMutation } from "@/features/quotes/hooks/quotes.mutations";
import { buildQuoteMessage } from "@/features/quotes/quotes.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { digitsOnly } from "@/utils/documents";
import { getErrorMessage } from "@/utils/errors";

import type { QuoteDetails, QuoteStatus } from "@/features/quotes/quotes.types";

/** Botões do orçamento: aprovar, recusar, reabrir, virar pedido, WhatsApp e imprimir. */
export function useQuoteActions(quote: QuoteDetails) {
  const navigate = useNavigate();
  const { formatCurrency, formatDate } = useSettings();
  const status = useChangeQuoteStatusMutation();
  const convert = useConvertQuoteMutation();
  const [message, setMessage] = useState<string | null>(null);

  const run = (action: Promise<unknown>) => {
    setMessage(null);
    action.catch((error: unknown) => setMessage(getErrorMessage(error)));
  };

  const setStatus = (next: Exclude<QuoteStatus, "converted">) => run(status.mutateAsync({ id: quote.id, status: next }));

  const toOrder = () => run(convert.mutateAsync(quote).then((orderId) => navigate(`/orders/${orderId}`)));

  const text = buildQuoteMessage(quote, quote.items, { currency: formatCurrency, date: formatDate });
  const phone = digitsOnly(quote.customerPhone);
  const whatsappUrl = `https://wa.me/${phone ? (phone.length <= 11 ? `55${phone}` : phone) : ""}?text=${encodeURIComponent(text)}`;

  return {
    approve: () => setStatus("approved"),
    reject: () => setStatus("rejected"),
    reopen: () => setStatus("open"),
    toOrder,
    whatsappUrl,
    print: () => window.print(),
    message,
    isBusy: status.isPending || convert.isPending,
    isConverting: convert.isPending,
  };
}
