import { MapPin, MessageCircle, Phone, Trash2, UserRound } from "lucide-react";

import { formatDocument } from "@/utils/documents";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

import type { ContactRow } from "@/components/ui/ContactTable";

interface ContactCardsProps<T extends ContactRow> {
  rows: T[];
  /** Ex.: "Cliente desde", "Fornecedor desde". */
  sinceLabel: string;
  onOpen: (row: T) => void;
  onDelete?: (row: T) => void;
  whatsappMessage: (row: T) => string;
}

const ACTION = "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium";

/** Pessoas no celular: tocar no cartão abre o cadastro; ligar e WhatsApp com um toque. */
export function ContactCards<T extends ContactRow>({ rows, sinceLabel, onOpen, onDelete, whatsappMessage }: ContactCardsProps<T>) {
  return (
    <div className="space-y-3 md:hidden">
      {rows.map((row) => (
        <article key={row.id} className="rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
          <button type="button" onClick={() => onOpen(row)} className="flex w-full items-center gap-3 p-4 text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <UserRound size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[var(--color-text-primary)]">{row.name}</span>
              <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                {sinceLabel} {new Date(row.createdAt).toLocaleDateString("pt-BR")}
              </span>
              {(row.city || row.document) && (
                <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[var(--color-text-secondary)]">
                  {row.city && <span className="inline-flex items-center gap-1"><MapPin size={12} />{[row.city, row.state].filter(Boolean).join(" / ")}</span>}
                  {row.document && <span>{formatDocument(row.document)}</span>}
                </span>
              )}
            </span>
          </button>
          {(row.phone || onDelete) && (
            <div className="flex items-center gap-2 border-t border-[var(--color-border-light)] px-4 py-2.5">
              {row.phone && (
                <>
                  <a href={`tel:${row.phone.replace(/\D/g, "")}`} className={`${ACTION} border-slate-200 text-slate-600`}><Phone size={14} /> Ligar</a>
                  <a href={buildWhatsAppUrl(row.phone, whatsappMessage(row))} target="_blank" rel="noreferrer" className={`${ACTION} border-green-200 text-green-700`}>
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                </>
              )}
              {onDelete && (
                <button type="button" onClick={() => onDelete(row)} aria-label={`Excluir ${row.name}`}
                  className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
