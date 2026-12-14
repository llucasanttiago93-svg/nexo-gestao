import { PageTitle } from "@/components/ui/PageTitle";
import { DebtorsList } from "@/features/finance/components/debtors/DebtorsList";

export function Debtors() {
  return (
    <div className="space-y-5">
      <PageTitle title="Quem está devendo" description="Clientes com fiado ou parcelas em aberto. Lembre pelo WhatsApp com um clique." />
      <DebtorsList />
    </div>
  );
}
