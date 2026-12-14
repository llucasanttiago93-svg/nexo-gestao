export interface Category {
  id: string;
  name: string;
  type: string;
  /** Categoria "pai" (subcategoria); null = categoria principal. */
  parentId: string | null;
  /** Quantos produtos estão nesta categoria (sem contar as subcategorias). */
  productCount: number;
  createdAt: string;
}

/** Categoria pronta para listas e campos de escolha, já na ordem da árvore. */
export interface CategoryOption {
  id: string;
  /** Nome completo, ex.: "Cabelo › Shampoos". */
  label: string;
  name: string;
  parentId: string | null;
  /** 0 = principal, 1 = subcategoria... */
  depth: number;
  productCount: number;
  hasChildren: boolean;
}
