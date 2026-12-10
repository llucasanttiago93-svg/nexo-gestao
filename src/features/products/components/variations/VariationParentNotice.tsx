import { Layers } from "lucide-react";
import { Link } from "react-router-dom";

import { useProductQuery } from "@/features/products/hooks/products.queries";

/** Aviso na edição de uma variação, com atalho para o produto principal. */
export function VariationParentNotice({ parentId }: { parentId: string }) {
  const { data: parent } = useProductQuery(parentId);

  return (
    <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
      <Layers className="h-5 w-5 shrink-0" />
      <p>
        Esta é uma variação de{" "}
        <Link to={`/products/${parentId}/edit`} className="font-semibold underline">
          {parent?.name ?? "outro produto"}
        </Link>
        .
      </p>
    </div>
  );
}
