import { useState } from "react";

import { Modal } from "@/components/ui/Modal";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { PosCloseSessionModal } from "@/features/pos/components/session/PosCloseSessionModal";
import { PosOpenSession } from "@/features/pos/components/session/PosOpenSession";
import { PosStaleSessionDialog } from "@/features/pos/components/session/PosStaleSessionDialog";
import { usePosSession } from "@/features/pos/hooks/usePosSession";
import { usePosStaleSession } from "@/features/pos/hooks/usePosStaleSession";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

/** Aviso do caixa de outro dia, com fechar e abrir o de hoje sem sair da tela. */
function StaleSessionFlow() {
  const pos = usePosSession();
  const stale = usePosStaleSession(pos.session);
  // Depois de fechar, oferece abrir o caixa de hoje ("Agora não" deixa para abrir no PDV).
  const [closing, setClosing] = useState(false);
  const askOpen = closing && !pos.isLoading && !pos.session;

  return (
    <>
      {pos.session && (
        <>
          <PosStaleSessionDialog stale={stale} onCloseSession={() => { setClosing(true); pos.openDialog("close"); }} />
          <PosCloseSessionModal open={pos.dialog === "close"} session={pos.session} summary={pos.details?.summary ?? null}
            error={pos.error} isSaving={pos.isSaving} onConfirm={pos.closeSession} onClose={() => { setClosing(false); pos.closeDialog(); }} />
        </>
      )}
      <Modal open={askOpen} onClose={() => setClosing(false)} title="Caixa fechado. Abrir o de hoje?" size="sm">
        <PosOpenSession error={pos.error} isSaving={pos.isSaving} onOpen={pos.openSession} />
        <button type="button" onClick={() => setClosing(false)} className="mt-3 h-10 w-full text-sm font-medium text-slate-600 hover:text-slate-900">
          Agora não (abro depois no PDV)
        </button>
      </Modal>
    </>
  );
}

/** Só para quem usa o caixa (módulo PDV e permissão de vender). Use nas telas de venda fora do PDV. */
export function PosStaleSessionGuard() {
  const { canAccess } = useModuleAccess();
  const { can } = usePermissions();
  if (!canAccess("pos") || !can("orders.create")) return null;
  return <StaleSessionFlow />;
}
