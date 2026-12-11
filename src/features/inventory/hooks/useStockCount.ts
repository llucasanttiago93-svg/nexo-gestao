import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import {
  addOneToCount,
  filterCountableProducts,
  findProductByCode,
  getCountDifferences,
  summarizeCount,
  type StockCounts,
} from "@/features/inventory/inventory.count.rules";
import { applyStockCount, getCountableProducts } from "@/features/inventory/services/inventory-count.service";
import { getErrorMessage } from "@/utils/errors";

const STORAGE_KEY = "nexo:stock-count";

/** Guarda a contagem no aparelho: dá para parar e continuar depois. */
function loadCounts(): StockCounts {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as unknown;
    return saved && typeof saved === "object" ? (saved as StockCounts) : {};
  } catch {
    return {};
  }
}

export function useStockCount() {
  const query = useQuery({ queryKey: ["inventory", "count-products"], queryFn: getCountableProducts });
  const products = useMemo(() => query.data ?? [], [query.data]);
  const [counts, setCountsState] = useState<StockCounts>(loadCounts);
  const [term, setTerm] = useState("");
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ text: string; ok: boolean } | null>(null);

  const setCounts = (next: StockCounts) => {
    setCountsState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const setCount = (productId: string, value: number | null) => {
    const next = { ...counts };
    if (value === null) delete next[productId];
    else next[productId] = value;
    setCounts(next);
  };

  const scan = (code: string) => {
    const product = findProductByCode(products, code);
    if (!product) return setScanMessage(`Nenhum produto com o código "${code.trim()}".`);
    setCounts(addOneToCount(counts, product.id));
    setScanMessage(`${product.name}: ${(counts[product.id] ?? 0) + 1} contado(s).`);
  };

  const differences = getCountDifferences(products, counts);

  const apply = () => {
    setResult(null);
    setProgress(0);
    const note = `Contagem de estoque de ${new Date().toLocaleDateString("pt-BR")}`;
    applyStockCount(differences, note, setProgress)
      .then(({ applied, failed }) => {
        if (failed.length === 0) setCounts({});
        setResult(
          failed.length
            ? { text: `${applied} acertado(s). Não deu certo em: ${failed.join(", ")}. Tente de novo.`, ok: false }
            : { text: `Pronto! ${applied} produto(s) acertado(s). Cada acerto ficou no histórico do produto.`, ok: true },
        );
        void queryClient.invalidateQueries({ queryKey: ["inventory"] });
        void queryClient.invalidateQueries({ queryKey: ["products"] });
      })
      .catch((error: unknown) => setResult({ text: getErrorMessage(error), ok: false }))
      .finally(() => setProgress(null));
  };

  return {
    query,
    visible: filterCountableProducts(products, term),
    counts,
    setCount,
    clear: () => setCounts({}),
    term,
    setTerm,
    scan,
    scanMessage,
    differences,
    summary: summarizeCount(products, counts),
    apply,
    progress,
    result,
  };
}
