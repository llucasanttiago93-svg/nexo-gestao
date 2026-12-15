import { ContactTable } from "@/components/ui/ContactTable";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";

import type { Supplier } from "@/features/suppliers/suppliers.types";

interface SupplierTableProps {
  suppliers: Supplier[];
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
}

/** Fornecedores no computador: a linha abre o cadastro (com as compras feitas com ele). */
export function SupplierTable({ suppliers, onEdit, onDelete }: SupplierTableProps) {
  const { can } = usePermissions();
  return (
    <ContactTable
      rows={suppliers}
      nameLabel="Fornecedor"
      onOpen={onEdit}
      onDelete={can("purchases.delete") ? onDelete : undefined}
      whatsappMessage={(supplier) => `Olá, ${supplier.name.split(" ")[0]}! Tudo bem? Gostaria de fazer um pedido.`}
    />
  );
}
