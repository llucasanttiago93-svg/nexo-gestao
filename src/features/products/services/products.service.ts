import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getCategoryTreeIds } from "@/features/categories/services/categories.service";
import { NO_CATEGORY } from "@/features/products/products.constants";
import { generateSku } from "@/features/products/products.rules";
import { toProductPayload, toProductUpdatePayload } from "@/features/products/repositories/product.mapper";
import { updateVariationsSharedFields } from "@/features/products/repositories/product-variations.repository";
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

/** Filtro de categoria: a escolhida e as subcategorias dela; "Sem categoria" vira null. */
async function resolveCategoryFilter(categoryId?: string): Promise<string[] | null | undefined> {
  if (!categoryId) return undefined;
  if (categoryId === NO_CATEGORY) return null;
  return getCategoryTreeIds(categoryId);
}

export async function getProducts(
  params: GetProductsParams = {},
): Promise<ProductsResult> {
  const organizationId = await getCurrentOrganizationId();
  const window = resolvePageWindow(params.page, params.pageSize);

  const categoryIds = await resolveCategoryFilter(params.categoryId);
  const { products, total } = await findProductsPage(organizationId, window, { ...params, categoryIds });

  return { products, ...buildPagination(total, window) };
}

export async function getProduct(productId: string): Promise<Product> {
  return findProductById(await getCurrentOrganizationId(), productId);
}

/** SKU em branco: o sistema cria um a partir do nome. */
function withSku(product: ProductFormData): ProductFormData {
  return product.sku.trim() ? product : { ...product, sku: generateSku(product.name) };
}

export async function createProduct(
  product: ProductFormData,
): Promise<Product> {
  const userId = await getCurrentUserId();
  const organizationId = await getCurrentOrganizationId();

  return insertProduct({ userId, organizationId }, toProductPayload(withSku(product)));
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
  const organizationId = await getCurrentOrganizationId();
  const payload = toProductUpdatePayload(withSku(product));
  const updated = await updateProductById(organizationId, productId, payload);

  // Variações seguem o produto principal na categoria e nos dados fiscais (relatórios e nota fiscal).
  if (updated.hasVariations) {
    const { category_id, ncm, cest, unit, origin, icms_st } = payload;
    await updateVariationsSharedFields(organizationId, productId, { category_id, ncm, cest, unit, origin, icms_st });
  }

  return updated;
}

export async function deleteProduct(productId: string): Promise<void> {
  await deleteProductById(await getCurrentOrganizationId(), productId);
}
