import { useMemo, useState } from "react";

import {
  addProductToCart,
  calculateSubtotal,
  changeCartItemQuantity,
  removeCartItem,
} from "@/features/orders/services/order-cart.service";
import { parseScanTerm, searchPosProducts } from "@/features/pos/pos.rules";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosProduct } from "@/features/pos/pos.types";

/** Carrinho do caixa e a busca de produtos. */
export function usePosCart(products: PosProduct[]) {
  const [items, setItems] = useState<OrderCreateItem[]>([]);
  const [term, setTerm] = useState("");
  const [warning, setWarning] = useState<string | null>(null);

  // "3*código" busca o código e adiciona 3 unidades.
  const scan = useMemo(() => parseScanTerm(term), [term]);
  const results = useMemo(() => searchPosProducts(products, scan.term), [products, scan.term]);
  const subtotal = useMemo(() => calculateSubtotal(items), [items]);
  const findProduct = (productId: string) => products.find((product) => product.id === productId);

  function addProduct(product: PosProduct, quantity = scan.quantity) {
    const next = addProductToCart(items, product, quantity);

    setWarning(next ? null : `Sem estoque suficiente de ${product.name} (tem ${product.stock}).`);
    if (next) setItems(next);
    setTerm("");
  }

  function changeQuantity(productId: string, quantity: number) {
    const product = findProduct(productId);
    if (product) setItems((current) => changeCartItemQuantity(current, product, quantity));
  }

  return {
    items,
    subtotal,
    term,
    results,
    warning,
    setTerm,
    /** Sem quantidade: 1 (ou a do "3*código"). */
    addProduct: (product: PosProduct, quantity?: number) => addProduct(product, quantity),
    quantityHint: scan.quantity > 1 ? scan.quantity : null,
    /** Enter na busca: adiciona o primeiro resultado (leitor de código de barras). */
    addFirstResult: () => {
      if (results[0]) addProduct(results[0]);
      else if (scan.term.trim()) setWarning(`Nenhum produto encontrado para "${scan.term.trim()}".`);
    },
    clearSearch: () => {
      setTerm("");
      setWarning(null);
    },
    changeQuantity,
    stockOf: (productId: string) => findProduct(productId)?.stock ?? 1,
    removeItem: (productId: string) => setItems((current) => removeCartItem(current, productId)),
    clear: () => {
      setItems([]);
      setWarning(null);
    },
    /** Pedido reaberto: o carrinho vem pronto. */
    load: (next: OrderCreateItem[]) => {
      setItems(next);
      setTerm("");
      setWarning(null);
    },
  };
}
