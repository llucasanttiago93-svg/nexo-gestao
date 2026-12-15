import { PageTitle } from "@/components/ui/PageTitle";
import { PaymentFeesForm } from "@/features/payment-fees/components/PaymentFeesForm";

export function PaymentFees() {
  return (
    <div className="space-y-5">
      <PageTitle
        title="Taxas das formas de pagamento"
        description="Quanto a maquininha, o banco e o Pix cobram em cada venda."
        learnMore="O Nexo desconta essas taxas do lucro no painel e na DRE. É uma estimativa: a taxa não é lançada no caixa."
      />
      <PaymentFeesForm />
    </div>
  );
}
