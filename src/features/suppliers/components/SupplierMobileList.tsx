import { ContactCards } from "@/components/ui/ContactCards";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";

import type { Supplier } from "@/features/suppliers/suppliers.types";

interface SupplierMobileListProps {
  suppliers: Supplier[];
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
}

export function SupplierMobileList({ suppliers, onEdit, onDelete }: SupplierMobileListProps) {
  const { can } = usePermissions();
  return (
    <ContactCards
      rows={suppliers}
      sinceLabel="Fornecedor desde"
      onOpen={onEdit}
      onDelete={can("purchases.delete") ? onDelete : undefined}
      whatsappMessage={(supplier) => `Olá, ${supplier.name.split(" ")[0]}! Tudo bem? Gostaria de fazer um pedido.`}
    />
  );
}
