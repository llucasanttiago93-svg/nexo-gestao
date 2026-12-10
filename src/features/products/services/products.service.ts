import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { toProductPayload, toProductUpdatePayload } from "@/features/products/repositories/product.mapper";
import {
  deleteProductById,
  findProductById,
  findProductsPage,
  insertProduct,
  updateProductById,
} from "@/features/products/repositories/products.repository";
import {
  buildPagination,
  resolvePageWindow,
} from "@/utils/pagination";

import type { ProductFormData } from "@/features/products/products.schema";
import type {
  GetProductsParams,
  Product,
  ProductsResult,
} from "@/features/products/products.types";

export async function getProducts(
  params: GetProductsParams = {},
): Promise<ProductsResult> {
  const organizationId = await getCurrentOrganizationId();
  const window = resolvePageWindow(params.page, params.pageSize);

  const { products, total } = await findProductsPage(organizationId, window, params);

  return { products, ...buildPagination(total, window) };
}

export async function getProduct(productId: string): Promise<Product> {
  return findProductById(await getCurrentOrganizationId(), productId);
}

export async function createProduct(
  product: ProductFormData,
): Promise<Product> {
  const userId = await getCurrentUserId();
  const organizationId = await getCurrentOrganizationId();

  return insertProduct({ userId, organizationId }, toProductPayload(product));
}

/**
 * Regra: o estoque não muda pela edição do cadastro, só pelo ajuste de estoque,
 * pelas vendas e pelas compras. Assim cada mudança fica no histórico e salvar o
 * formulário não desfaz uma venda feita enquanto ele estava aberto.
 */
export async function updateProduct(
  productId: string,
  product: ProductFormData,
): Promise<Product> {
  return updateProductById(
    await getCurrentOrganizationId(),
    productId,
    toProductUpdatePayload(product),
  );
}

export async function deleteProduct(productId: string): Promise<void> {
  await deleteProductById(await getCurrentOrganizationId(), productId);
}
