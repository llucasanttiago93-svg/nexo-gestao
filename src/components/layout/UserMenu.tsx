import { LogOut } from "lucide-react";
import { useState } from "react";

import { useCurrentUserDisplay } from "@/components/layout/useCurrentUserDisplay";

/** Avatar do usuário com menu para sair. */
export function UserMenu() {
  const user = useCurrentUserDisplay();
  const [open, setOpen] = useState(false);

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

        <span className="hidden max-w-[180px] text-left lg:block">
          <span className="block truncate text-sm font-semibold leading-5 text-[var(--color-text-primary)]">
            {user.name}
          </span>
          <span className="block text-xs text-[var(--color-text-secondary)]">{user.roleLabel}</span>
        </span>
      </button>

      {open && (
        <>
          <button type="button" aria-label="Fechar menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />

          <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            <div className="border-b border-slate-100 px-3 pb-3 pt-1">
              <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>

            <button
              type="button"
              onClick={() => user.signOut()}
              className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </>
      )}
    </div>
  );
}
