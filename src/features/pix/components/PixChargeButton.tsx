import { useState } from "react";
import { QrCode } from "lucide-react";

import Button from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PixChargePanel } from "@/features/pix/components/PixChargePanel";

import type { PixChargeOptions } from "@/features/pix/hooks/usePixCharge";

/** Botão "Cobrar por PIX" que abre o código copia e cola numa janela. */
export function PixChargeButton(props: PixChargeOptions & { variant?: "primary" | "secondary"; className?: string }) {
  const [open, setOpen] = useState(false);
  const { variant = "secondary", className, ...options } = props;

  return (
    <>
      <Button variant={variant} className={className} onClick={() => setOpen(true)}>
        <QrCode className="h-4 w-4" aria-hidden="true" />
        Cobrar por PIX
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Cobrar por PIX" description={options.title}>
        <PixChargePanel {...options} />
      </Modal>
    </>
  );
}
