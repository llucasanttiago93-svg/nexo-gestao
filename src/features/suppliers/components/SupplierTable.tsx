import {
  Edit3,
  Mail,
  MoreHorizontal,
  Phone,
  Trash2,
  User,
} from "lucide-react";

import type { Supplier } from "@/features/suppliers/suppliers.types";
import { Can } from "@/features/permissions/components/Can";

interface SupplierTableProps {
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

function formatPhone(value: string | null) {
  if (!value) {
    return "—";
  }

  return value;
}

export function SupplierTable({
  suppliers,
  onEdit,
  onDelete,
}: SupplierTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px]">
          <thead>
            <tr className="border-b border-[var(--color-border-light)] bg-slate-50">
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Fornecedor
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Contato
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Documento
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Cidade
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Cadastro
              </th>

              <th className="w-20 px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Ações
              </th>
            </tr>
          </thead>

          <tbody>
            {suppliers.map((supplier) => (
              <tr
                key={supplier.id}
                className="border-b border-[var(--color-border-light)] transition last:border-b-0 hover:bg-slate-50/70"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                      <User size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                        {supplier.name}
                      </p>

                      {supplier.email && (
                        <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
                          {supplier.email}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <div className="space-y-1">
                    {supplier.email && (
                      <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                        <Mail
                          size={13}
                          className="shrink-0 text-[var(--color-text-muted)]"
                        />

                        <span className="max-w-[220px] truncate">
                          {supplier.email}
                        </span>
                      </div>
                    )}

                    {supplier.phone && (
                      <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                        <Phone
                          size={13}
                          className="shrink-0 text-[var(--color-text-muted)]"
                        />

                        <span>
                          {formatPhone(supplier.phone)}
                        </span>
                      </div>
                    )}

                    {!supplier.email &&
                      !supplier.phone && (
                        <span className="text-xs text-[var(--color-text-muted)]">
                          —
                        </span>
                      )}
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                  {supplier.document || "—"}
                </td>

                <td className="px-5 py-4">
                  <div className="max-w-[180px]">
                    <p className="truncate text-sm text-[var(--color-text-secondary)]">
                      {supplier.city || "—"}
                    </p>

                    {supplier.state && (
                      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                        {supplier.state}
                      </p>
                    )}
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                  {formatDate(supplier.createdAt)}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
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

                    <button
                      type="button"
                      title="Mais opções"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition hover:bg-slate-100 hover:text-[var(--color-text-primary)]"
                    >
                      <MoreHorizontal size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}