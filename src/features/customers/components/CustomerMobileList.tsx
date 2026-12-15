import { ContactCards } from "@/components/ui/ContactCards";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";

import type { Customer } from "@/features/customers/customers.types";

interface CustomerMobileListProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export function CustomerMobileList({ customers, onEdit, onDelete }: CustomerMobileListProps) {
  const { can } = usePermissions();
  return (
    <ContactCards
      rows={customers}
      sinceLabel="Cliente desde"
      onOpen={onEdit}
      onDelete={can("customers.delete") ? onDelete : undefined}
      whatsappMessage={(customer) => `Olá, ${customer.name.split(" ")[0]}! Tudo bem?`}
    />
  );
}
