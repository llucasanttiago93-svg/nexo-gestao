import { useCustomerQuery } from "@/features/customers/hooks/customers.queries";
import { buildOrderDocumentHtml, buildOrderMessage } from "@/features/orders/orders.document.format";
import { joinAddress } from "@/utils/address";
import { useCompanyProfileQuery } from "@/features/settings/hooks/settings.queries";
import { printHtml } from "@/utils/print";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

import type { OrderDetails } from "@/features/orders/orders.types";

/** Imprimir o pedido (A4) e mandar o resumo pelo WhatsApp do cliente. */
export function useOrderDocument(order: OrderDetails) {
  const company = useCompanyProfileQuery().data;
  const customer = useCustomerQuery(order.customerId ?? undefined).data;
  const companyName = company?.name ?? "";

  const print = () =>
    printHtml(
      buildOrderDocumentHtml(
        order,
        {
          name: companyName,
          document: company?.document ?? null,
          phone: company?.phone ?? null,
          address: company ? joinAddress({ street: company.address, number: company.number, district: company.neighborhood, city: company.city, state: company.state }) : null,
        },
        {
          name: order.customerName,
          document: customer?.document ?? null,
          phone: customer?.phone ?? null,
          address: customer ? joinAddress({ street: customer.address, number: customer.number, district: customer.neighborhood, city: customer.city, state: customer.state }) : null,
        },
      ),
    );

  return {
    print,
    whatsappUrl: buildWhatsAppUrl(customer?.phone, buildOrderMessage(order, companyName)),
    hasPhone: Boolean(customer?.phone),
  };
}
