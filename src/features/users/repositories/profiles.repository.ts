import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

interface ProfileNameRow {
  id: string;
  full_name: string | null;
}

/** Nome de cada usuário, pelo id. Quem não pode ver o perfil fica de fora. */
export async function findProfileNames(userIds: string[]): Promise<Map<string, string | null>> {
  if (userIds.length === 0) {
    return new Map();
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", userIds);

  throwIfError(error, "Não foi possível carregar os nomes da equipe");

  return new Map(((data ?? []) as ProfileNameRow[]).map((row) => [row.id, row.full_name]));
}
