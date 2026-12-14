import { useState } from "react";

/**
 * Marcar e desmarcar linhas de uma lista (ex.: conferência de importação).
 * Começa tudo marcado; guarda só as desmarcadas, pela chave da linha.
 */
export function useRowSelection() {
  const [excluded, setExcluded] = useState<Set<number>>(() => new Set());

  return {
    isSelected: (key: number) => !excluded.has(key),
    toggle: (key: number) =>
      setExcluded((current) => {
        const next = new Set(current);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      }),
    /** Marca (ou desmarca) todas as chaves dadas, ex.: as que aparecem na busca. */
    setMany: (keys: number[], selected: boolean) =>
      setExcluded((current) => {
        const next = new Set(current);
        for (const key of keys) {
          if (selected) next.delete(key);
          else next.add(key);
        }
        return next;
      }),
    reset: () => setExcluded(new Set()),
  };
}

export type RowSelection = ReturnType<typeof useRowSelection>;
