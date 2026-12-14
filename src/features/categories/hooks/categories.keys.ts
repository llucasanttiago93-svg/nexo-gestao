export const categoriesQueryKeys = {
  all: ["categories"] as const,
  products: () => [...categoriesQueryKeys.all, "products"] as const,
};
