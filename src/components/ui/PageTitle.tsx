interface PageTitleProps {
  title: string;
  description: string;
}

/** Título e subtítulo no topo das páginas. */
export function PageTitle({ title, description }: PageTitleProps) {
  return (
    <div className="min-w-0">
      <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-2xl">
        {title}
      </h1>

      <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">
        {description}
      </p>
    </div>
  );
}
