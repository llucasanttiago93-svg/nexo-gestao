import { ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { findPageParent } from "@/app/page-parents";

/** "← Voltar para ..." no topo de toda tela que fica dentro de outra, sempre no mesmo lugar. */
export function BackLink() {
  const { pathname } = useLocation();
  const parent = findPageParent(pathname);
  if (!parent) return null;

  return (
    <Link
      to={parent.to}
      className="mb-3 inline-flex h-9 items-center gap-2 rounded-lg pr-2 text-sm font-medium text-[var(--color-text-secondary)] transition hover:text-[var(--color-text-primary)] print:hidden"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Voltar para {parent.label}
    </Link>
  );
}
