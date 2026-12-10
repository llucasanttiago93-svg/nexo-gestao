import { InlineAlert } from "@/components/ui/InlineAlert";
import { PageTitle } from "@/components/ui/PageTitle";

interface ProductNotFoundProps {
  errorMessage: string;
  onBack: () => void;
}

export function ProductNotFound({ errorMessage, onBack }: ProductNotFoundProps) {
  return (
    <div className="space-y-4">
      <section>
        <PageTitle
          title="Produto não encontrado"
          description="Não foi possível carregar este produto."
        />
      </section>

      {errorMessage && <InlineAlert message={errorMessage} />}

      <button
        type="button"
        onClick={onBack}
        className="rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
      >
        Voltar para produtos
      </button>
    </div>
  );
}
