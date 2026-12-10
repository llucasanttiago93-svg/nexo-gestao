import { ArrowRight, UsersRound } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Card from "@/components/ui/Card";

export function UsersAccessCard() {
  const navigate = useNavigate();

  return (
    <Card
      title="Usuários e permissões"
      description="Gerencie quem tem acesso à sua organização e quais ações cada pessoa pode realizar."
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100">
            <UsersRound size={20} className="text-gray-700" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Acesso à organização
            </h3>

            <p className="mt-1 max-w-xl text-sm leading-6 text-gray-500">
              Convide colaboradores, consulte os usuários da empresa
              e gerencie seus perfis de acesso.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/users")}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 sm:w-auto"
        >
          Gerenciar usuários
          <ArrowRight size={16} />
        </button>
      </div>
    </Card>
  );
}
