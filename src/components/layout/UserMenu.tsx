import { LogOut } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { useCurrentUserDisplay } from "@/components/layout/useCurrentUserDisplay";
import { useNavigation } from "@/components/layout/useNavigation";

const ITEM = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50";

/** Nome do usuário no canto direito: abre Equipe, Configurações, Assinatura, Histórico e Sair. */
export function UserMenu() {
  const user = useCurrentUserDisplay();
  const { footer, account } = useNavigation();
  // Equipe e Configurações primeiro; depois assinatura, histórico...
  const items = [...footer, ...account];
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label="Menu do usuário"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg p-1 transition hover:bg-slate-100"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
          {user.initials}
        </span>

        <span className="hidden max-w-[160px] text-left xl:block">
          <span className="block truncate text-sm font-semibold leading-5 text-[var(--color-text-primary)]">
            {user.name}
          </span>
          <span className="block text-xs text-[var(--color-text-secondary)]">{user.roleLabel}</span>
        </span>
      </button>

      {open && (
        <>
          <button type="button" aria-label="Fechar menu" className="fixed inset-0 z-40 cursor-default" onClick={close} />

          <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            <div className="border-b border-slate-100 px-3 pb-3 pt-1">
              <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>

            {items.length > 0 && (
              <div className="border-b border-slate-100 py-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link key={item.to} to={item.to} onClick={close} className={ITEM}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}

            <button type="button" onClick={() => user.signOut()} className={`mt-1 ${ITEM}`}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sair
            </button>
          </div>
        </>
      )}
    </div>
  );
}
