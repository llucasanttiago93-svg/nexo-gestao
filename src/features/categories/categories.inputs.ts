/** Dados para criar ou alterar uma categoria de produto. */
export interface CategoryInput {
  name: string;
  /** Vazio ou null = categoria principal. */
  parentId: string | null;
}
