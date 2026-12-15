import { MessageCircle, Trash2, UserRound } from "lucide-react";

import { formatDocument } from "@/utils/documents";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

export interface ContactRow {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  document: string | null;
  city: string | null;
  state: string | null;
  createdAt: string;
}

interface ContactTableProps<T extends ContactRow> {
  rows: T[];
  /** Ex.: "Cliente", "Fornecedor". */
  nameLabel: string;
  onOpen: (row: T) => void;
  /** Sem isso, o botão de excluir não aparece (ex.: sem permissão). */
  onDelete?: (row: T) => void;
  whatsappMessage: (row: T) => string;
}

const HEAD = "px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]";
const ICON_BUTTON = "flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition";

/** Lista de pessoas (clientes, fornecedores) no computador: clicar na linha abre o cadastro. */
export function ContactTable<T extends ContactRow>({ rows, nameLabel, onOpen, onDelete, whatsappMessage }: ContactTableProps<T>) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-[var(--color-border-light)] bg-slate-50">
              {[nameLabel, "Telefone", "CPF / CNPJ", "Cidade", "Cadastro"].map((label) => <th key={label} className={HEAD}>{label}</th>)}
              <th className={`${HEAD} w-24 text-right`}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} tabIndex={0} onClick={() => onOpen(row)} onKeyDown={(event) => event.key === "Enter" && onOpen(row)}
                aria-label={`Abrir ${row.name}`}
                className="cursor-pointer border-b border-[var(--color-border-light)] transition last:border-b-0 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                      <UserRound size={17} />
                    </div>
                    <div className="min-w-0">
                      <p className="max-w-[260px] truncate text-sm font-semibold text-[var(--color-text-primary)]">{row.name}</p>
                      {row.email && <p className="mt-0.5 max-w-[260px] truncate text-xs text-[var(--color-text-muted)]">{row.email}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm text-[var(--color-text-secondary)]">{row.phone || "—"}</td>
                <td className="px-5 py-3.5 text-sm text-[var(--color-text-secondary)]">{row.document ? formatDocument(row.document) : "—"}</td>
                <td className="px-5 py-3.5 text-sm text-[var(--color-text-secondary)]">
                  <span className="block max-w-[180px] truncate">{row.city ? `${row.city}${row.state ? ` / ${row.state}` : ""}` : "—"}</span>
                </td>
                <td className="px-5 py-3.5 text-sm text-[var(--color-text-secondary)]">{new Date(row.createdAt).toLocaleDateString("pt-BR")}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
                    {row.phone ? (
                      <a href={buildWhatsAppUrl(row.phone, whatsappMessage(row))} target="_blank" rel="noreferrer" title="Mandar mensagem pelo WhatsApp"
                        aria-label={`WhatsApp de ${row.name}`} className={`${ICON_BUTTON} hover:bg-green-50 hover:text-green-700`}>
                        <MessageCircle size={16} />
                      </a>
                    ) : <span className="h-9 w-9" aria-hidden="true" />}
                    {onDelete ? (
                      <button type="button" onClick={() => onDelete(row)} title="Excluir" aria-label={`Excluir ${row.name}`}
                        className={`${ICON_BUTTON} hover:bg-red-50 hover:text-red-600`}>
                        <Trash2 size={16} />
                      </button>
                    ) : <span className="h-9 w-9" aria-hidden="true" />}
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
