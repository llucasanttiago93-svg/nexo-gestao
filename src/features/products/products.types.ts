export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  minStock: number;
  status: "active" | "inactive";
  createdAt: string;
}
export type ProductStatusFilter = "active" | "inactive" | "all";

export interface GetProductsParams {
  search?: string;
  categoryId?: string;
  status?: ProductStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface ProductsResult {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
