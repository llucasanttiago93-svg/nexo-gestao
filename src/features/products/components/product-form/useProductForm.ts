import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  productSchema,
  type ProductFormData,
} from "@/features/products/products.schema";

const EMPTY_PRODUCT: ProductFormData = {
  name: "",
  sku: "",
  categoryId: "",
  price: 0,
  costPrice: 0,
  stock: 0,
  minStock: 0,
  status: "active",
  barcode: "",
  ncm: "",
  cest: "",
  unit: "UN",
  origin: 0,
  icmsSt: false,
  brand: "",
  weightKg: 0,
  widthCm: 0,
  heightCm: 0,
  lengthCm: 0,
};

/** Estado do formulário de produto, recarregado quando os valores iniciais mudam. */
export function useProductForm(defaultValues?: Partial<ProductFormData>) {
  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { ...EMPTY_PRODUCT, ...defaultValues },
  });

  const { reset } = form;

  useEffect(() => {
    if (defaultValues) {
      reset({ ...EMPTY_PRODUCT, ...defaultValues });
    }
  }, [defaultValues, reset]);

  return form;
}
