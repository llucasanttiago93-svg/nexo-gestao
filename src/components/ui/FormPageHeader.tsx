import { ArrowLeft, type LucideIcon } from "lucide-react";

interface FormPageHeaderProps {
  backLabel: string;
  onBack: () => void;
  icon: LucideIcon;
  /** Cores do ícone, ex.: "bg-orange-50 text-orange-600". */
  iconClassName: string;
  title: string;
  description: string;
}

/** Cabeçalho das telas de cadastro e edição: voltar + ícone + título. */
export function FormPageHeader({
  backLabel,
  onBack,
  icon: Icon,
  iconClassName,
  title,
  description,
}: FormPageHeaderProps) {
  return (
    <section>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)] transition hover:text-[var(--color-text-primary)]"
      >
        <ArrowLeft size={17} />
        {backLabel}
      </button>

      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon size={20} />
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
            {title}
          </h1>

          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
