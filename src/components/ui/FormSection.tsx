import type { PropsWithChildren } from "react";

interface FormSectionProps {
  title: string;
  description: string;
}

/** Bloco branco com título usado para agrupar campos de formulário. */
export function FormSection({
  title,
  description,
  children,
}: PropsWithChildren<FormSectionProps>) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
          {title}
        </h2>

        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {description}
        </p>
      </div>

      {children}
    </section>
  );
}
