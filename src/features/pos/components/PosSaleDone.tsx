import { CheckCircle2, Printer } from "lucide-react";
import { Link } from "react-router-dom";

import { buildReceiptHtml } from "@/features/pos/pos.receipt.format";
import { useCompanyProfileQuery } from "@/features/settings/hooks/settings.queries";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { joinAddress } from "@/utils/address";
import { printHtml } from "@/utils/print";

import type { CompletedSale } from "@/features/pos/hooks/usePosCheckout";

interface PosSaleDoneProps {
  sale: CompletedSale;
  onNewSale: () => void;
}

const BUTTON = "inline-flex h-10 items-center gap-2 rounded-lg border border-green-300 bg-white px-4 text-sm font-medium text-green-800";

/** Aviso de venda concluída: troco em destaque, recibo e atalho para a próxima venda. */
export function PosSaleDone({ sale, onNewSale }: PosSaleDoneProps) {
  const { formatCurrency } = useSettings();
  const company = useCompanyProfileQuery().data;

  function printReceipt() {
    printHtml(
      buildReceiptHtml({
        companyName: company?.name ?? "",
        companyDocument: company?.document ?? null,
        companyPhone: company?.phone ?? null,
        companyAddress: company ? joinAddress({ street: company.address, number: company.number, district: company.neighborhood, city: company.city, state: company.state }) : null,
        orderNumber: sale.orderNumber,
        date: new Date(),
        customerName: sale.customerName,
        items: sale.items,
        subtotal: sale.subtotal,
        discount: sale.discount,
        shipping: sale.shipping,
        total: sale.total,
        payments: sale.payments,
        change: sale.change,
        dueDate: sale.dueDate,
      }),
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-green-200 bg-green-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
        <div className="text-sm text-green-800">
          <p>
            Venda <strong>#{sale.orderNumber}</strong> concluída: {formatCurrency(sale.total)}.
          </p>
          {sale.change > 0 && (
            <p className="mt-1 text-lg font-bold text-green-900">Troco: {formatCurrency(sale.change)}</p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={printReceipt} className={BUTTON}>
          <Printer className="h-4 w-4" /> Imprimir recibo
        </button>
        <Link to={`/orders/${sale.orderId}`} className={BUTTON}>
          Ver pedido
        </Link>
        <button type="button" onClick={onNewSale} className="h-10 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white">
          Nova venda
        </button>
      </div>
    </div>
  );
}
