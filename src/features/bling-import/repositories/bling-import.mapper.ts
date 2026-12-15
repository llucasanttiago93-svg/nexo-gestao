import type {
  ImportBill,
  ImportInvoice,
  ImportSupplierInvoice,
  ImportOrder,
  ImportPerson,
  ImportProduct,
  ImportPurchase,
} from "@/features/bling-import/bling-import.types";

/** Formato que as funções bling_import_* do banco esperam (migração 044). */
export function toProductPayload(product: ImportProduct) {
  return {
    ref: product.ref, name: product.name, sku: product.sku, price: product.price, cost: product.cost,
    stock: product.stock, min_stock: product.minStock, unit: product.unit, ncm: product.ncm, cest: product.cest,
    barcode: product.barcode, origin: product.origin, active: product.active, category: product.category,
  };
}

export function toProductDetailsPayload(product: ImportProduct) {
  return {
    ref: product.ref, brand: product.brand, weight_kg: product.weightKg,
    width_cm: product.widthCm, height_cm: product.heightCm, length_cm: product.lengthCm,
  };
}

export function toCustomerDetailsPayload(person: ImportPerson) {
  return { ref: person.ref, since: person.since, birth_date: person.birthDate };
}

export function toPersonPayload(person: ImportPerson) {
  return {
    ref: person.ref, name: person.name, document: person.document, email: person.email, phone: person.phone,
    address: person.address, number: person.number, complement: person.complement, neighborhood: person.neighborhood,
    city: person.city, state: person.state, zip_code: person.zipCode, state_registration: person.stateRegistration,
    notes: person.notes,
  };
}

export function toOrderPayload(order: ImportOrder) {
  return {
    ref: order.ref, status: order.status, date: order.date, customer_document: order.customerDocument, customer_name: order.customerName,
    payment_method: order.paymentMethod, payment_status: order.paymentStatus, discount: order.discount,
    shipping: order.shipping, total: order.total, notes: order.notes,
    buyer: { ...order.buyer, zip_code: order.buyer.zipCode },
    items: order.items.map((item) => ({ name: item.name, sku: item.sku, quantity: item.quantity, unit_price: item.unitPrice, total: item.total })),
  };
}

export function toBillPayload(bill: ImportBill) {
  return {
    ref: bill.ref, description: bill.description, person_document: bill.personDocument, person_name: bill.personName,
    order_ref: bill.orderRef, category: bill.category, account: bill.account, due_date: bill.dueDate,
    amount: bill.amount, paid_amount: bill.paidAmount, paid_at: bill.paidAt, status: bill.status,
    payment_method: bill.paymentMethod, notes: bill.notes,
  };
}

/** Nota antiga da empresa (função bling_import_fiscal_documents, migração 052). */
export function toFiscalDocumentPayload(invoice: ImportInvoice) {
  return {
    ref: invoice.ref, key: invoice.key, model: invoice.model, series: invoice.series, number: invoice.number,
    issued_at: invoice.issuedAt, total: invoice.total, recipient_name: invoice.recipientName,
    recipient_document: invoice.recipientDocument, protocol: invoice.protocol,
    status: invoice.cancelled ? "cancelled" : "authorized",
    payload: { det: invoice.lines.map((prod) => ({ prod })) },
    xml: invoice.xml,
  };
}

/** Nota de fornecedor que vira compra (função bling_import_supplier_invoices, migração 052). */
export function toSupplierInvoicePayload(invoice: ImportSupplierInvoice) {
  return {
    ref: invoice.ref, number: invoice.number, date: invoice.date, supplier_document: invoice.supplierDocument,
    supplier_name: invoice.supplierName, total: invoice.total,
    items: invoice.items.map((item) => ({ ...item, unit_cost: item.unitCost })),
  };
}

export function toPurchasePayload(purchase: ImportPurchase) {
  return {
    ref: purchase.ref, number: purchase.number, date: purchase.date, supplier_document: purchase.supplierDocument,
    supplier_name: purchase.supplierName, total: purchase.total, notes: purchase.notes,
    items: purchase.items.map((item) => ({ name: item.name, sku: item.sku, quantity: item.quantity, unit_cost: item.unitCost, total: item.total })),
  };
}
