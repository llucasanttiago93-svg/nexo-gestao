import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { createProductCategory, getProductCategories } from "@/features/categories/services/categories.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { generateSku } from "@/features/products/products.rules";
import { toProductPayload, toProductUpdatePayload } from "@/features/products/repositories/product.mapper";
import { findProductIdsBySkus } from "@/features/products/repositories/products-bulk.repository";
import { insertProduct, updateProductById } from "@/features/products/repositories/products.repository";
import { getErrorMessage } from "@/utils/errors";

import type { ImportResult, ImportRow } from "@/features/products/products.import.row";
import type { ProductFormData } from "@/features/products/products.schema";

const categoryKey = (parentId: string | null, name: string) => `${parentId ?? ""}|${name.trim().toLowerCase()}`;

/** Acha a categoria pelo caminho ("Roupas" › "Camisas") e cria as que faltam. */
async function createCategoryResolver() {
  const known = new Map((await getProductCategories()).map((category) => [categoryKey(category.parentId, category.name), category.id]));

  return async (path: string[]): Promise<string> => {
    let parentId: string | null = null;
    for (const name of path) {
      const key = categoryKey(parentId, name);
      let id = known.get(key);
      if (!id) {
        id = (await createProductCategory({ name: name.trim(), parentId })).id;
        known.set(key, id);
      }
      parentId = id;
    }
    return parentId ?? "";
  };
}

/**
 * Importa as linhas válidas: código novo cria o produto (com o estoque da planilha);
 * código que já existe atualiza o cadastro, mas não mexe no estoque
 * (estoque só muda por ajuste, venda ou compra, para ficar no histórico).
 */
export async function importProducts(rows: ImportRow[], onProgress?: (done: number) => void): Promise<ImportResult> {
  const owner = { userId: await getCurrentUserId(), organizationId: await getCurrentOrganizationId() };
  const valid = rows.filter((row): row is ImportRow & { data: ProductFormData } => row.data !== null);
  const existing = await findProductIdsBySkus(owner.organizationId, valid.map((row) => row.data.sku).filter(Boolean));
  const resolveCategory = await createCategoryResolver();
  const result: ImportResult = { created: 0, updated: 0, failed: [] };

  for (const [index, row] of valid.entries()) {
    try {
      const categoryId = row.categoryPath.length ? await resolveCategory(row.categoryPath) : "";
      const product = { ...row.data, categoryId, sku: row.data.sku || generateSku(row.data.name) };
      const existingId = existing.get(product.sku);
      if (existingId) {
        await updateProductById(owner.organizationId, existingId, toProductUpdatePayload(product));
        result.updated += 1;
      } else {
        await insertProduct(owner, toProductPayload(product));
        result.created += 1;
      }
    } catch (error) {
      result.failed.push({ line: row.line, message: getErrorMessage(error, "Não foi possível salvar este produto.") });
    }
    onProgress?.(index + 1);
  }
  return result;
}
