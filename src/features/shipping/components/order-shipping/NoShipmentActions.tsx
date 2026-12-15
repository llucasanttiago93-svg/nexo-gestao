import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import { Can } from "@/features/permissions/components/Can";

interface NoShipmentActionsProps {
  correiosConnected: boolean;
  onCreateLabel: () => void;
  onManual: () => void;
  onPrintAddress: () => void;
}

/** Botões do pedido que ainda não foi enviado. */
export function NoShipmentActions({ correiosConnected, onCreateLabel, onManual, onPrintAddress }: NoShipmentActionsProps) {
  return (
    <div className="mt-4 space-y-2">
      <Can permission="orders.edit">
        {correiosConnected ? (
          <Button size="sm" className="w-full" onClick={onCreateLabel}>Gerar etiqueta dos Correios</Button>
        ) : (
          <Can permission="settings.edit">
            <Link to="/settings/shipping" className="block rounded-lg bg-blue-50 p-2.5 text-xs leading-5 text-blue-800 hover:bg-blue-100">
              Para gerar a etiqueta dos Correios por aqui, ligue o seu contrato em <strong>Configurações › Envio e etiquetas</strong>.
            </Link>
          </Can>
        )}
        <Button size="sm" variant="secondary" className="w-full" onClick={onManual}>Informar rastreio</Button>
      </Can>
      <Button size="sm" variant="ghost" className="w-full" onClick={onPrintAddress}>Imprimir etiqueta de endereço</Button>
    </div>
  );
}
