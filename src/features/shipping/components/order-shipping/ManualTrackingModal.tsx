import type { FormEvent } from "react";

import { FormActions } from "@/components/ui/FormActions";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { useManualTrackingForm } from "@/features/shipping/hooks/useManualTrackingForm";
import { MANUAL_CARRIER_OPTIONS } from "@/features/shipping/shipping.constants";

import type { ShippingCarrier } from "@/features/shipping/shipping.types";

interface ManualTrackingModalProps {
  orderId: string;
  onClose: () => void;
}

const SELECT_CLASS = "h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10";

/** Rastreio de um envio feito fora do Nexo (Jadlog, Loggi, Correios no balcão, motoboy). */
export function ManualTrackingModal({ orderId, onClose }: ManualTrackingModalProps) {
  const form = useManualTrackingForm(orderId, onClose);
  const isOwn = form.carrier === "own";

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    form.submit();
  }

  return (
    <Modal open onClose={onClose} title="Informar rastreio" description="Para envios feitos fora do Nexo: no balcão da agência, pela Jadlog, motoboy...">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="shipping-carrier" className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]">Transportadora</label>
          <select id="shipping-carrier" value={form.carrier} onChange={(event) => form.setCarrier(event.target.value as ShippingCarrier)} className={SELECT_CLASS}>
            {MANUAL_CARRIER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>

        <TextField
          id="shipping-code"
          label={isOwn ? "Código de rastreio (se tiver)" : "Código de rastreio"}
          value={form.trackingCode}
          onChange={(event) => form.setTrackingCode(event.target.value)}
          placeholder={form.carrier === "correios" ? "Ex.: AB123456789BR" : ""}
          autoComplete="off"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="shipping-service" label="Serviço (opcional)" value={form.serviceName} onChange={(event) => form.setServiceName(event.target.value)} placeholder="Ex.: PAC, .Package" />
          <TextField id="shipping-freight" label="Frete pago, R$ (opcional)" value={form.freight} onChange={(event) => form.setFreight(event.target.value)} inputMode="decimal" placeholder="0,00" />
        </div>

        {form.error && <InlineAlert message={form.error} />}
        <FormActions submitLabel="Salvar rastreio" isSubmitting={form.isSaving} onCancel={onClose} />
      </form>
    </Modal>
  );
}
