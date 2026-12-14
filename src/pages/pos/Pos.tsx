import { PageTitle } from "@/components/ui/PageTitle";
import { PosSessionScreen } from "@/features/pos/components/session/PosSessionScreen";

export function Pos() {
  return (
    <div className="space-y-5">
      <PageTitle title="PDV (frente de caixa)" description="Venda rápida no balcão: abra o caixa, passe os produtos e receba." />
      <PosSessionScreen />
    </div>
  );
}
