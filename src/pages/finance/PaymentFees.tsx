import { PageTitle } from "@/components/ui/PageTitle";
import { PaymentFeesForm } from "@/features/payment-fees/components/PaymentFeesForm";

export function PaymentFees() {
  return (
    <div className="space-y-5">
      <PageTitle
        title="Taxas das formas de pagamento"
        description="Quanto a maquininha, o banco ou o Pix cobram em cada venda. O Nexo desconta essas taxas no resultado (DRE) para mostrar o lucro de verdade."
      />
      <PaymentFeesForm />
    </div>
  );
}
