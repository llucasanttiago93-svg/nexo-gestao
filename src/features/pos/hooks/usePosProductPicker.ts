import { useState } from "react";

import { getAvailableStock, type LinePricing } from "@/features/orders/services/order-cart.service";
import { useLinePricing } from "@/features/pos/hooks/useLinePricing";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosProduct } from "@/features/pos/pos.types";

interface PickerCart {
  items: OrderCreateItem[];
  results: PosProduct[];
  quantityHint: number | null;
  setTerm: (value: string) => void;
  addProduct: (product: PosProduct, quantity?: number, pricing?: LinePricing) => void;
  addFirstResult: () => void;
}

const SCANNER_KEY = "nexo.pos.scanner";

function readScanner(): boolean {
  try {
    return window.localStorage.getItem(SCANNER_KEY) === "on";
  } catch {
    return false;
  }
}

/**
 * Aba Produto como no Bling: escolher mostra a ficha do produto (quantidade, valor unitário, desconto) e "Inserir" lança.
 * Com o leitor de código de barras ligado, o produto lido entra direto (lembrado neste aparelho).
 */
export function usePosProductPicker(cart: PickerCart) {
  const [scanner, setScanner] = useState(readScanner);
  const [selected, setSelected] = useState<PosProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const pricing = useLinePricing();
  const available = selected ? getAvailableStock(selected, cart.items) : 0;

  function pick(product: PosProduct) {
    if (scanner) {
      cart.addProduct(product);
      return;
    }
    setSelected(product);
    setQuantity(cart.quantityHint ?? 1);
    pricing.load(product.price, 0);
    cart.setTerm("");
  }

  return {
    scanner,
    toggleScanner: () => {
      const next = !scanner;
      setScanner(next);
      try { window.localStorage.setItem(SCANNER_KEY, next ? "on" : "off"); } catch { /* sem espaço: só não lembra */ }
    },
    selected,
    available,
    quantity,
    setQuantity,
    pricing,
    pick,
    /** Enter na busca: leitor ligado lança direto; desligado abre a ficha do primeiro resultado. */
    submit: () => {
      if (!scanner && cart.results[0]) pick(cart.results[0]);
      else cart.addFirstResult();
    },
    insert: () => {
      if (!selected || quantity < 1 || quantity > available) return;
      cart.addProduct(selected, quantity, pricing.resolve(quantity));
      setSelected(null);
      setQuantity(1);
    },
    clear: () => setSelected(null),
  };
}

export type PosProductPicker = ReturnType<typeof usePosProductPicker>;
