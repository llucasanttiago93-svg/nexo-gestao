import type { ReactNode } from "react";

interface FinanceSectionTitleProps {
  title: string;
  description: string;
  /** Conteúdo à direita do título (contador, botão...). */
  aside?: ReactNode;
}

export function FinanceSectionTitle({ title, description, aside }: FinanceSectionTitleProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      {aside}
    </div>
  );
}

