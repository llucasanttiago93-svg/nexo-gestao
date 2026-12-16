import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PosRegister } from "@/features/pos/components/PosRegister";
import { PosCloseSessionModal } from "@/features/pos/components/session/PosCloseSessionModal";
import { PosMovementModal } from "@/features/pos/components/session/PosMovementModal";
import { PosOpenSession } from "@/features/pos/components/session/PosOpenSession";
import { PosSessionBar } from "@/features/pos/components/session/PosSessionBar";
import { PosStaleSessionDialog } from "@/features/pos/components/session/PosStaleSessionDialog";
import { usePosSession } from "@/features/pos/hooks/usePosSession";
import { usePosStaleSession } from "@/features/pos/hooks/usePosStaleSession";

/** Frente de caixa: pede para abrir o caixa e, com ele aberto, mostra a venda e as ações do caixa. */
interface PosSessionScreenProps {
  /** Pedido em aberto para abrir no caixa (link "Abrir no PDV"). */
  initialOrderId: string | null;
  onInitialOrderOpened: () => void;
}

export function PosSessionScreen({ initialOrderId, onInitialOrderOpened }: PosSessionScreenProps) {
  const pos = usePosSession();
  const stale = usePosStaleSession(pos.session);

  if (pos.isLoading) return <p className="text-sm text-slate-500">Carregando o caixa...</p>;
  if (pos.loadError) return <ErrorPanel title="Não foi possível abrir o caixa" error={pos.loadError} onRetry={pos.retry} />;
  if (!pos.session) return <PosOpenSession error={pos.error} isSaving={pos.isSaving} onOpen={pos.openSession} />;

  const summary = pos.details?.summary ?? null;
  const movementType = pos.dialog === "withdrawal" || pos.dialog === "supply" ? pos.dialog : null;

  return (
    <div className="space-y-5 xl:space-y-3">
      <PosSessionBar
        session={pos.session}
        summary={summary}
        staleDay={stale.stale ? stale.openedDay : null}
        onWithdrawal={() => pos.openDialog("withdrawal")}
        onSupply={() => pos.openDialog("supply")}
        onClose={() => pos.openDialog("close")}
      />
      <PosRegister key={pos.session.id} sessionId={pos.session.id} initialOrderId={initialOrderId} onInitialOrderOpened={onInitialOrderOpened} />
      <PosStaleSessionDialog stale={stale} onCloseSession={() => pos.openDialog("close")} />
      <PosMovementModal type={movementType} error={pos.error} isSaving={pos.isSaving} onSave={pos.recordMovement} onClose={pos.closeDialog} />
      <PosCloseSessionModal
        open={pos.dialog === "close"}
        session={pos.session}
        summary={summary}
        error={pos.error}
        isSaving={pos.isSaving}
        onConfirm={pos.closeSession}
        onClose={pos.closeDialog}
      />
    </div>
  );
}
