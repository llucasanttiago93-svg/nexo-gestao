import { useState } from "react";

import { calculateCashChange, cashPortion, dateAfter, nextInstallment, resolveInstallments, withMethod } from "@/features/pos/pos.installments.rules";
import { todayIso } from "@/features/pos/pos.rules";
import { parseBrazilianDecimal } from "@/utils/decimal";

import type { InstallmentRow } from "@/features/pos/pos.installments.rules";
import type { PosPaymentMethod } from "@/features/pos/pos.types";

/** Parcela na tela: o valor fica como digitado (vazio = divide o que falta). */
export interface InstallmentRowState {
  id: number;
  dueDate: string;
  amountText: string;
  method: PosPaymentMethod;
  notes: string;
}

const toAmount = (text: string) => (text.trim() === "" ? null : parseBrazilianDecimal(text) || 0);
const toRule = (row: InstallmentRowState): InstallmentRow => ({ ...row, amount: toAmount(row.amountText) });
const firstRow = (today: string): InstallmentRowState[] => [{ id: 1, dueDate: today, amountText: "", method: "cash", notes: "" }];

/** Parcelas como no Bling (Dias, Data, Valor, Forma, Observação), o dinheiro recebido e o troco. */
export function usePosInstallments(total: number) {
  const today = todayIso();
  const [rows, setRows] = useState<InstallmentRowState[]>(() => firstRow(today));
  const [receivedText, setReceivedText] = useState("");
  const update = (id: number, change: (row: InstallmentRowState) => InstallmentRowState) =>
    setRows((current) => current.map((row) => (row.id === id ? change(row) : row)));

  const installments = resolveInstallments(total, rows.map(toRule));
  const cash = cashPortion(installments);
  const receivedCash = cash > 0 ? toAmount(receivedText) : null;

  return {
    today,
    rows,
    installments,
    hasCash: cash > 0,
    receivedText,
    setReceivedText,
    receivedCash,
    change: calculateCashChange(receivedCash, cash),
    setDays: (id: number, text: string) => update(id, (row) => ({ ...row, dueDate: dateAfter(today, Math.max(Number(text) || 0, 0)) })),
    setDate: (id: number, dueDate: string) => update(id, (row) => ({ ...row, dueDate })),
    setAmount: (id: number, amountText: string) => update(id, (row) => ({ ...row, amountText })),
    setNotes: (id: number, notes: string) => update(id, (row) => ({ ...row, notes })),
    setMethod: (id: number, method: PosPaymentMethod) =>
      update(id, (row) => { const next = withMethod(toRule(row), method, today); return { ...row, method: next.method, dueDate: next.dueDate }; }),
    add: () => setRows((current) => {
      const next = nextInstallment(current.map(toRule), today, Date.now());
      return [...current, { ...next, amountText: "" }];
    }),
    remove: (id: number) => setRows((current) => (current.length > 1 ? current.filter((row) => row.id !== id) : current)),
    reset: () => {
      setRows(firstRow(todayIso()));
      setReceivedText("");
    },
  };
}

export type PosInstallments = ReturnType<typeof usePosInstallments>;
