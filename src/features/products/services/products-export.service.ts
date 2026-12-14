import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { PRODUCT_SHEET_HEADER, productToSheetRow } from "@/features/products/products.export.format";
import { findAllProducts } from "@/features/products/repositories/products-bulk.repository";
import { toCsv } from "@/utils/csv";

/** Planilha com todos os produtos (abre no Excel e pode ser importada de volta). */
export async function buildProductsSheet(): Promise<string> {
  const products = await findAllProducts(await getCurrentOrganizationId());
  return toCsv([PRODUCT_SHEET_HEADER, ...products.map(productToSheetRow)]);
}
