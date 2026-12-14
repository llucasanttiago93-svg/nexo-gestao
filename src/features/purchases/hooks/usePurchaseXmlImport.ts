import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { parseNfeXml, type XmlInvoice } from "@/features/purchases/purchases.nfe-xml";
import { hasFractionalQuantity, matchXmlItems, type XmlLine } from "@/features/purchases/purchases.xml.rules";
import { prepareXmlPurchase } from "@/features/purchases/services/purchases-xml.service";
import { getErrorMessage } from "@/utils/errors";
import { getFileExtension, readTextFile } from "@/utils/files";

import type { PurchaseForm } from "@/features/purchases/hooks/usePurchaseForm";
import type { PurchaseProduct } from "@/features/purchases/purchases.types";
import type { Supplier } from "@/features/suppliers/suppliers.types";

const digits = (text: string | null) => (text ?? "").replace(/\D/g, "");

interface Options {
  products: PurchaseProduct[];
  suppliers: Supplier[];
}

/** Entrada da compra pelo XML da NF-e: lê, confere os itens e preenche a "Nova compra". */
export function usePurchaseXmlImport(form: PurchaseForm, options: Options) {
  const queryClient = useQueryClient();
  const [invoice, setInvoice] = useState<XmlInvoice | null>(null);
  const [lines, setLines] = useState<XmlLine[]>([]);
  const [markup, setMarkup] = useState(100);
  const [readError, setReadError] = useState<string | null>(null);

  const supplier = invoice ? options.suppliers.find((item) => digits(item.document) === digits(invoice.supplier.document)) ?? null : null;

  const mutation = useMutation({
    mutationFn: () => prepareXmlPurchase({ invoice: invoice as XmlInvoice, lines, supplierId: supplier?.id ?? null, markupPercent: markup }),
    onSuccess: (draft) => {
      const current = invoice as XmlInvoice;
      form.loadDraft({
        ...draft,
        purchaseDate: current.issueDate,
        installments: Math.max(current.dueDates.length, 1),
        firstDueDate: current.dueDates[0] ?? current.issueDate,
        notes: `NF-e nº ${current.number} de ${current.supplier.name}`,
      });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      setInvoice(null);
    },
  });

  async function selectFile(file: File) {
    setReadError(null);
    mutation.reset();
    if (getFileExtension(file.name) !== "xml") throw new Error("Escolha o arquivo .xml da nota (não o PDF/DANFE).");
    const parsed = parseNfeXml(await readTextFile(file));
    setInvoice(parsed);
    setLines(matchXmlItems(parsed.items, options.products));
  }

  return {
    invoice, lines, supplier,
    newCount: lines.filter((line) => !line.product).length,
    fractional: hasFractionalQuantity(lines),
    markup, setMarkup,
    selectFile: (file: File) => void selectFile(file).catch((error: unknown) => setReadError(getErrorMessage(error, "Não foi possível ler o XML."))),
    readError,
    confirm: () => mutation.mutate(),
    cancel: () => setInvoice(null),
    isSaving: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível preparar a compra.") : null,
  };
}
