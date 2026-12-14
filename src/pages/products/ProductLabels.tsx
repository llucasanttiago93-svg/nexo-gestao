import { PageTitle } from "@/components/ui/PageTitle";
import { ProductLabels as ProductLabelsTool } from "@/features/products/components/labels/ProductLabels";

export function ProductLabels() {
  return (
    <div className="space-y-5">
      <PageTitle title="Etiquetas de preço" description="Imprima etiquetas com nome, preço e código de barras para colar nos produtos." />
      <ProductLabelsTool />
    </div>
  );
}
