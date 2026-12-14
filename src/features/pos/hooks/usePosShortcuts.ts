import { useEffect, useMemo, useRef } from "react";

import { POS_PAYMENT_METHODS } from "@/features/pos/pos.constants";

import type { PosPaymentMethod } from "@/features/pos/pos.types";

interface ShortcutActions {
  enabled: boolean;
  onFinish: () => void;
  onMethod: (method: PosPaymentMethod) => void;
  onClearSearch: () => void;
}

/**
 * Atalhos do caixa: F2 busca, F4 desconto, Alt+1..4 forma de pagamento, F9 finaliza, Esc limpa a busca.
 * Devolve as referências dos campos que os atalhos focam.
 */
export function usePosShortcutRefs() {
  const searchRef = useRef<HTMLInputElement>(null);
  const discountRef = useRef<HTMLInputElement>(null);
  return useMemo(() => ({ searchRef, discountRef }), []);
}

export function usePosShortcuts(actions: ShortcutActions, refs: ReturnType<typeof usePosShortcutRefs>) {
  const latest = useRef(actions);

  useEffect(() => {
    latest.current = actions;
  });

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const current = latest.current;
      if (!current.enabled || document.querySelector('[role="dialog"]')) return;

      const methodIndex = event.altKey ? Number(event.key) - 1 : -1;
      if (methodIndex >= 0 && methodIndex < POS_PAYMENT_METHODS.length) {
        event.preventDefault();
        current.onMethod(POS_PAYMENT_METHODS[methodIndex].value);
        return;
      }

      const actionsByKey: Record<string, () => void> = {
        F2: () => refs.searchRef.current?.focus(),
        F4: () => refs.discountRef.current?.focus(),
        F9: () => current.onFinish(),
        Escape: () => {
          current.onClearSearch();
          refs.searchRef.current?.focus();
        },
      };
      const action = actionsByKey[event.key];
      if (action) {
        event.preventDefault();
        action();
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [refs]);
}
