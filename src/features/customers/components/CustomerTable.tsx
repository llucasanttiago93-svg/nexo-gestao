import { ContactTable } from "@/components/ui/ContactTable";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";

import type { Customer } from "@/features/customers/customers.types";

interface CustomerTableProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

/** Clientes no computador: a linha abre o cadastro (histórico, fiado e crédito ficam lá). */
export function CustomerTable({ customers, onEdit, onDelete }: CustomerTableProps) {
  const { can } = usePermissions();
  return (
    <ContactTable
      rows={customers}
      nameLabel="Cliente"
      onOpen={onEdit}
      onDelete={can("customers.delete") ? onDelete : undefined}
      whatsappMessage={(customer) => `Olá, ${customer.name.split(" ")[0]}! Tudo bem?`}
    />
  );
}
