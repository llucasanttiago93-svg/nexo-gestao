import { Save } from "lucide-react";

import Button from "@/components/ui/Button";

interface SaveFormFooterProps {
  label: string;
  errorMessage: string;
  successMessage: string;
  isDirty: boolean;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

/** Rodapé dos formulários de configurações: mensagem de status + botão salvar. */
export function SaveFormFooter({
  label,
  errorMessage,
  successMessage,
  isDirty,
  isPending,
  isError,
  isSuccess,
}: SaveFormFooterProps) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-end">
      {isError && (
        <p className="mr-auto text-sm text-red-600">{errorMessage}</p>
      )}

      {isSuccess && !isDirty && (
        <p className="mr-auto text-sm text-green-600">{successMessage}</p>
      )}

      <Button
        type="submit"
        loading={isPending}
        disabled={!isDirty || isPending}
        className="w-full sm:w-auto"
      >
        <Save size={16} />
        {label}
      </Button>
    </div>
  );
}
