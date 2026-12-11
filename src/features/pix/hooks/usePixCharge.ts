import { useState } from "react";

import { useCompanyProfileQuery } from "@/features/settings/hooks/settings.queries";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { buildPixPayload } from "@/utils/pix";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

export interface PixChargeOptions {
  amount: number;
  /** Aparece no extrato de quem recebe (ex.: "PEDIDO12"). */
  reference: string;
  /** Frase do início da mensagem do WhatsApp (ex.: "Pedido #12"). */
  title: string;
  phone?: string | null;
}

/** Gera o PIX copia e cola da empresa com o valor e prepara cópia e envio pelo WhatsApp. */
export function usePixCharge({ amount, reference, title, phone }: PixChargeOptions) {
  const profile = useCompanyProfileQuery();
  const { formatCurrency } = useSettings();
  const [copied, setCopied] = useState(false);
  const company = profile.data;

  const payload = company?.pix_key
    ? buildPixPayload({
        key: company.pix_key,
        receiverName: company.name,
        receiverCity: company.city ?? "",
        amount,
        reference,
      })
    : null;

  const message = payload
    ? `${title}: ${formatCurrency(amount)}.\nPara pagar, copie o código abaixo e cole no app do seu banco, na opção PIX copia e cola:\n\n${payload}`
    : "";

  const copy = async () => {
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return {
    isLoading: profile.isLoading,
    payload,
    copied,
    copy,
    whatsappUrl: payload ? buildWhatsAppUrl(phone, message) : null,
  };
}
