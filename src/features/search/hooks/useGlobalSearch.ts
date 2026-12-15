import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useNavigation } from "@/components/layout/useNavigation";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { matchPages, moveSelection, type SearchResult } from "@/features/search/search.rules";
import { searchEverything } from "@/features/search/services/search.service";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";
import { useDebounce } from "@/hooks/useDebounce";

/** Busca rápida: Ctrl+K (ou o botão) abre; setas escolhem; Enter abre o resultado. */
export function useGlobalSearch() {
  const navigate = useNavigate();
  const { sections, footer, account } = useNavigation();
  const { can } = usePermissions();
  const { canAccess } = useModuleAccess();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [selected, setSelected] = useState(0);
  const debounced = useDebounce(term, 250);

  const scope = {
    products: canAccess("products") && can("products.view"),
    customers: canAccess("customers") && can("customers.view"),
    orders: canAccess("orders") && can("orders.view"),
  };
  const records = useQuery({
    queryKey: ["search", debounced, scope],
    queryFn: () => searchEverything(debounced, scope),
    enabled: open && debounced.trim().length >= 2,
    staleTime: 30_000,
  });

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pages = matchPages([...sections.flatMap((section) => section.items), ...footer, ...account], term);
  const results: SearchResult[] = [...pages, ...(debounced === term ? records.data ?? [] : [])];

  function close() {
    setOpen(false);
    setTerm("");
    setSelected(0);
  }

  function go(result: SearchResult | undefined) {
    if (!result) return;
    close();
    navigate(result.to);
  }

  return {
    open, show: () => setOpen(true), close,
    term, setTerm: (value: string) => { setTerm(value); setSelected(0); },
    results, selected, setSelected,
    isSearching: records.isFetching || debounced !== term,
    go,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setSelected((current) => moveSelection(current, results.length, event.key === "ArrowDown" ? 1 : -1));
      }
      if (event.key === "Enter") go(results[selected]);
      if (event.key === "Escape") close();
    },
  };
}
