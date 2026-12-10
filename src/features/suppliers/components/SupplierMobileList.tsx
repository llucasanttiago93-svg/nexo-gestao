import {
  Edit3,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
} from "lucide-react";

import type { Supplier } from "@/features/suppliers/suppliers.types";
import { Can } from "@/features/permissions/components/Can";

interface SupplierMobileListProps {
  suppliers: Supplier[];
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function SupplierMobileList({
  suppliers,
  onEdit,
  onDelete,
}: SupplierMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {suppliers.map((supplier) => (
        <article
          key={supplier.id}
          className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                <User size={18} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                  {supplier.name}
                </h3>

                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  Fornecedor desde{" "}
                  {formatDate(supplier.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Can permission="purchases.edit">
                <button
                  type="button"
                  onClick={() => onEdit(supplier)}
                  title="Editar fornecedor"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition hover:bg-blue-50 hover:text-blue-600"
                >
                  <Edit3 size={16} />
                </button>
              </Can>

              <Can permission="purchases.delete">
                <button
                  type="button"
                  onClick={() => onDelete(supplier)}
                  title="Excluir fornecedor"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </Can>
            </div>
          </div>

          <div className="mt-4 space-y-2 border-t border-[var(--color-border-light)] pt-3">
            {supplier.email && (
              <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                <Mail
                  size={14}
                  className="shrink-0 text-[var(--color-text-muted)]"
                />

                <span className="min-w-0 truncate">
                  {supplier.email}
                </span>
              </div>
            )}

            {supplier.phone && (
              <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                <Phone
                  size={14}
                  className="shrink-0 text-[var(--color-text-muted)]"
                />

                <span>{supplier.phone}</span>
              </div>
            )}

            {(supplier.city || supplier.state) && (
              <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                <MapPin
                  size={14}
                  className="shrink-0 text-[var(--color-text-muted)]"
                />

                <span className="truncate">
                  {[supplier.city, supplier.state]
                    .filter(Boolean)
                    .join(" - ")}
                </span>
              </div>
            )}

            {supplier.document && (
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs text-[var(--color-text-muted)]">
                  Documento
                </span>

                <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                  {supplier.document}
                </span>
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}