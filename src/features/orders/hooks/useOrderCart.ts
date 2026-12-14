import { useMemo, useState } from "react";

import {
  addProductToCart,
  calculateSubtotal,
  changeCartItemQuantity,
  clampToAvailable,
  getAddableProducts,
  getAvailableStock,
  removeCartItem,
} from "@/features/orders/services/order-cart.service";

import type {
  OrderCreateItem,
  OrderCreateProduct,
} from "@/features/orders/orders.types";

/** Itens do pedido e o produto que está sendo escolhido para adicionar. */
export function useOrderCart(products: OrderCreateProduct[], initialItems: OrderCreateItem[] = []) {
  const [items, setItems] = useState<OrderCreateItem[]>(initialItems);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);

  const findProduct = (productId: string) =>
    products.find((product) => product.id === productId);

  const selectedProduct = findProduct(selectedProductId);
  const selectedAvailable = selectedProduct
    ? getAvailableStock(selectedProduct, items)
    : 1;

  const subtotal = useMemo(() => calculateSubtotal(items), [items]);

  function selectProduct(productId: string) {
    setSelectedProductId(productId);
    setQuantity(1);
  }

  function changeSelectedQuantity(value: number) {
    if (Number.isFinite(value) && selectedProduct) {
      setQuantity(clampToAvailable(value, selectedAvailable));
    }
  }

  function addSelected() {
    if (!selectedProduct) return;

    const nextItems = addProductToCart(items, selectedProduct, quantity);

    if (!nextItems) return;

    setItems(nextItems);
    selectProduct("");
  }

  function changeItemQuantity(productId: string, value: number) {
    const product = findProduct(productId);

    if (product) {
      setItems((current) => changeCartItemQuantity(current, product, value));
    }
  }

  return {
    items,
    subtotal,
    addableProducts: getAddableProducts(products, items),
    availableStockOf: (product: OrderCreateProduct) =>
      getAvailableStock(product, items),
    stockOf: (productId: string) => findProduct(productId)?.stock,
    selection: {
      productId: selectedProductId,
      quantity,
      maxQuantity: selectedProductId ? Math.max(1, selectedAvailable) : 1,
    },
    selectProduct,
    changeSelectedQuantity,
    addSelected,
    changeItemQuantity,
    removeItem: (productId: string) =>
      setItems((current) => removeCartItem(current, productId)),
  };
}
