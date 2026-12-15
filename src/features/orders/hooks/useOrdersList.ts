import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useOrdersQuery } from "@/features/orders/hooks/orders.queries";
import { parseStatusFilter } from "@/features/orders/orders.rules";
import { useDebounce } from "@/hooks/useDebounce";
import { presetSelection, type PeriodSelection } from "@/utils/period";

import type { OrderStatusFilter, PaymentStatus } from "@/features/orders/orders.types";

const PAGE_SIZE = 25;
const DEFAULT_STATUS: OrderStatusFilter = "open";
const defaultPeriod = () => presetSelection("30d");

/** Busca, filtros e página da listagem; mudar um filtro volta para a página 1. */
export function useOrdersList() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");
  // Como no Bling: abre nos pedidos em aberto dos últimos 30 dias. "?periodo=todos" (link do painel) abre em todas as datas.
  const [status, setStatus] = useState<OrderStatusFilter>(() => parseStatusFilter(params.get("status")));
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "all">("all");
  const [period, setPeriod] = useState<PeriodSelection | null>(() => (params.get("periodo") === "todos" ? null : defaultPeriod()));
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 200);
  const query = useOrdersQuery({ search: debouncedSearch, status, paymentStatus, period, page, pageSize: PAGE_SIZE });

  function withPageReset<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  function clearFilters() {
    setSearch("");
    setStatus(DEFAULT_STATUS);
    setPaymentStatus("all");
    setPeriod(defaultPeriod());
    setPage(1);
  }

  const isDefault = !search && status === DEFAULT_STATUS && paymentStatus === "all" && period?.preset === "30d";

  return {
    query,
    search,
    status,
    paymentStatus,
    period,
    isDefault,
    setPage,
    setPeriod: withPageReset(setPeriod),
    setSearch: withPageReset(setSearch),
    setStatus: withPageReset(setStatus),
    setPaymentStatus: withPageReset(setPaymentStatus),
    /** Todas as datas (a lista vazia oferece isso). */
    showAllDates: () => withPageReset(setPeriod)(null),
    clearFilters,
  };
}
