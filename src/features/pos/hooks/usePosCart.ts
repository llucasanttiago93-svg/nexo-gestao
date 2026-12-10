import { useMemo, useState } from "react";

import {
  addProductToCart,
  calculateSubtotal,
  changeCartItemQuantity,
  removeCartItem,
} from "@/features/orders/services/order-cart.service";
import { searchPosProducts } from "@/features/pos/pos.rules";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosProduct } from "@/features/pos/pos.types";

/** Carrinho do caixa e a busca de produtos. */
export function usePosCart(products: PosProduct[]) {
  const [items, setItems] = useState<OrderCreateItem[]>([]);
  const [term, setTerm] = useState("");
  const [warning, setWarning] = useState<string | null>(null);

  const results = useMemo(() => searchPosProducts(products, term), [products, term]);
  const subtotal = useMemo(() => calculateSubtotal(items), [items]);
  const findProduct = (productId: string) => products.find((product) => product.id === productId);

  function addProduct(product: PosProduct) {
    const next = addProductToCart(items, product, 1);

    setWarning(next ? null : `Sem estoque suficiente de ${product.name}.`);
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
    addProduct,
    /** Enter na busca: adiciona o primeiro resultado (leitor de código de barras). */
    addFirstResult: () => results[0] && addProduct(results[0]),
    changeQuantity,
    stockOf: (productId: string) => findProduct(productId)?.stock ?? 1,
    removeItem: (productId: string) => setItems((current) => removeCartItem(current, productId)),
    clear: () => {
      setItems([]);
      setWarning(null);
    },
  };
}
