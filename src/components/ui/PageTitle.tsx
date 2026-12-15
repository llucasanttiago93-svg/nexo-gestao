import { LearnMore } from "@/components/ui/LearnMore";

interface PageTitleProps {
  title: string;
  /** Uma frase curta que complementa o título. */
  description: string;
  /** Só quando precisa: até duas frases curtas, abertas em "Saiba mais". */
  learnMore?: string;
}

/** Título e subtítulo no topo das páginas. */
export function PageTitle({ title, description, learnMore }: PageTitleProps) {
  return (
    <div className="min-w-0">
      <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-2xl">
        {title}
      </h1>

      <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">
        {description}
      </p>

      {learnMore && <LearnMore className="mt-1">{learnMore}</LearnMore>}
    </div>
  );
}
