import { useEffect, useRef } from "react";

interface OrderParamOptions {
  /** Pedido pedido no link (`/pos?order=...`), ou null. */
  orderId: string | null;
  /** Produtos carregados: só dá para montar o carrinho depois disso. */
  ready: boolean;
  open: (orderId: string) => void;
  /** Tira o pedido do link, para não reabrir ao atualizar a tela. */
  onOpened: () => void;
}

/** "Abrir no PDV" da tela do pedido: reabre o pedido uma vez, quando o caixa está pronto. */
export function usePosOrderParam({ orderId, ready, open, onOpened }: OrderParamOptions) {
  const done = useRef<string | null>(null);
  const latest = useRef({ open, onOpened });

  useEffect(() => {
    latest.current = { open, onOpened };
  });

  useEffect(() => {
    if (!orderId || !ready || done.current === orderId) return;
    done.current = orderId;
    latest.current.open(orderId);
    latest.current.onOpened();
  }, [orderId, ready]);
}
