import { EmptyState } from "@/components/ui/EmptyState";

export function UsersEmptyState() {
  return (
    <EmptyState
      title="Nenhum usuário encontrado"
      description="Só você usa o sistema por enquanto. Convide sua equipe no botão Convidar usuário."
    />
  );
}