import { useState, type ReactNode } from "react";

import { Pencil, Search, X } from "lucide-react";

import { filterOrderCustomers } from "@/features/orders/orders.customer.rules";

import type { OrderCreateCustomer } from "@/features/orders/orders.types";

interface CustomerPickerProps {
  customers: OrderCreateCustomer[];
  value: string;
  onChange: (customerId: string) => void;
  /** Mostrado quando a busca não acha ninguém (ex.: link para cadastrar). */
  notFound?: ReactNode;
  /** Texto abaixo do campo quando ninguém foi escolhido (ex.: "Sem cliente = consumidor final"). */
  emptyHint?: string;
  /** Mostra "Editar cadastro" ao lado de "Trocar" quando o cliente está escolhido. */
  onEdit?: () => void;
}

function describe(customer: OrderCreateCustomer): string {
  return [customer.phone, customer.document].filter(Boolean).join(" · ");
}

const ACTION = "inline-flex h-10 shrink-0 items-center gap-1 rounded-lg px-2 text-sm font-medium text-blue-700 hover:bg-blue-100";

function SelectedCustomer({ customer, onClear, onEdit }: { customer: OrderCreateCustomer; onClear: () => void; onEdit?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">{customer.name}</p>
        {describe(customer) && <p className="truncate text-xs text-slate-600">{describe(customer)}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {onEdit && (
          <button type="button" onClick={onEdit} className={ACTION}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Editar cadastro
          </button>
        )}
        <button type="button" onClick={onClear} className={ACTION}>
          <X className="h-4 w-4" aria-hidden="true" />
          Trocar cliente
        </button>
      </div>
    </div>
  );
}

/** Procura o cliente por nome, telefone ou CPF/CNPJ; Enter escolhe o primeiro da lista. */
export function CustomerPicker({ customers, value, onChange, notFound, emptyHint, onEdit }: CustomerPickerProps) {
  const [term, setTerm] = useState("");
  const selected = customers.find((customer) => customer.id === value);
  const results = filterOrderCustomers(customers, term);

  function pick(customerId: string) {
    onChange(customerId);
    setTerm("");
  }

  if (selected) return <SelectedCustomer customer={selected} onClear={() => onChange("")} onEdit={onEdit} />;

  return (
    <div className="relative">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (results[0]) pick(results[0].id);
          }}
          placeholder="Procurar cliente: nome, telefone ou CPF"
          aria-label="Procurar cliente"
          className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm"
        />
      </label>

      {results.length > 0 && (
        <ul className="absolute inset-x-0 top-12 z-20 max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {results.map((customer) => (
            <li key={customer.id}>
              <button type="button" onClick={() => pick(customer.id)} className="block w-full px-3 py-2.5 text-left hover:bg-slate-50">
                <span className="block text-sm font-medium text-slate-900">{customer.name}</span>
                {describe(customer) && <span className="block text-xs text-slate-500">{describe(customer)}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}

      {term.trim() && results.length === 0 && (
        <div className="mt-2 text-sm text-slate-500">Nenhum cliente com esse nome, telefone ou CPF. {notFound}</div>
      )}
      {!term.trim() && emptyHint && <p className="mt-1 text-xs text-slate-500">{emptyHint}</p>}
    </div>
  );
}
