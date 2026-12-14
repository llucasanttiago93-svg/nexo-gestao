import { createProduct } from "@/features/products/services/products.service";
import { mergeDraftItems, toNewProductData, type XmlLine } from "@/features/purchases/purchases.xml.rules";
import { createSupplier } from "@/features/suppliers/services/suppliers.service";

import type { XmlInvoice } from "@/features/purchases/purchases.nfe-xml";
import type { PurchaseDraftItem } from "@/features/purchases/purchases.types";

interface PrepareInput {
  invoice: XmlInvoice;
  lines: XmlLine[];
  /** Fornecedor já cadastrado com o CNPJ da nota; null = cadastrar. */
  supplierId: string | null;
  markupPercent: number;
}

async function ensureSupplier(invoice: XmlInvoice, supplierId: string | null): Promise<string> {
  if (supplierId) return supplierId;
  const supplier = invoice.supplier;
  const created = await createSupplier({
    name: supplier.tradeName || supplier.name,
    email: "",
    phone: supplier.phone,
    document: supplier.document,
    address: supplier.address,
    number: supplier.number,
    complement: "",
    neighborhood: supplier.neighborhood,
    city: supplier.city,
    state: supplier.state,
    zipCode: supplier.zipCode,
    notes: supplier.tradeName ? `Razão social: ${supplier.name}` : "",
  });
  return created.id;
}

/** Cadastra o produto novo; se o código já existir (ex.: produto inativo), o sistema cria outro código. */
async function createFromLine(line: XmlLine, markupPercent: number) {
  const data = toNewProductData(line.item, markupPercent);
  try {
    return await createProduct(data);
  } catch {
    return createProduct({ ...data, sku: "" });
  }
}

/**
 * Prepara a compra a partir da nota: cadastra o fornecedor e os produtos que faltam
 * e devolve os itens prontos para a tela "Nova compra" (a pessoa ainda confere e salva).
 */
export async function prepareXmlPurchase(input: PrepareInput): Promise<{ supplierId: string; items: PurchaseDraftItem[] }> {
  const supplierId = await ensureSupplier(input.invoice, input.supplierId);
  const items: PurchaseDraftItem[] = [];

  for (const line of input.lines) {
    const product = line.product ?? (await createFromLine(line, input.markupPercent));
    items.push({ productId: product.id, name: product.name, sku: product.sku, quantity: line.quantity, unitCost: Math.round(line.item.unitCost * 100) / 100 });
  }
  return { supplierId, items: mergeDraftItems(items) };
}
