import { ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

import { FiscalSettingsForm } from "@/features/fiscal/components/fiscal-settings/FiscalSettingsForm";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Como emitir a nota de teste a partir de um pedido. */
function TestInstructions() {
  return (
    <div className="rounded-lg bg-blue-50 p-4 text-sm leading-6 text-blue-900">
      <p className="font-medium">Como emitir a nota de teste</p>
      <ol className="mt-1 list-decimal space-y-1 pl-5">
        <li>Abra a lista de pedidos e entre em um pedido.</li>
        <li>De preferência, um pedido com cliente com CPF ou CNPJ e endereço, e produtos com NCM (código fiscal do produto).</li>
        <li>Clique em &quot;Emitir nota fiscal&quot;, confira e confirme.</li>
      </ol>
      <p className="mt-2 text-xs">A nota de teste não vale como nota de verdade. Na Dotcompany, cada nota de teste autorizada custa R$ 0,04.</p>
      <Link
        to="/orders"
        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
      >
        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
        Abrir pedidos
      </Link>
    </div>
  );
}

/** Etapa 5: testar e, quando der certo, passar a emitir notas de verdade. */
export function TestStep({ settings }: { settings: FiscalSettings }) {
  const testing = settings.environment === "homologation";

  return (
    <div className="space-y-6">
      {testing && <TestInstructions />}

      <div className="space-y-2 border-t border-[var(--color-border)] pt-5">
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          {testing ? "Quando a nota de teste der certo" : "Ambiente e numeração"}
        </h3>
        {testing && (
          <p className="text-sm leading-6 text-[var(--color-text-secondary)]">
            Escolha &quot;Notas de verdade&quot;, confira a numeração e salve. Na etapa 3, troque a chave de teste pela chave de
            produção da Dotcompany (começa com dc_live_).
          </p>
        )}
      </div>

      <FiscalSettingsForm part="numbering" submitLabel="Salvar" />
    </div>
  );
}
