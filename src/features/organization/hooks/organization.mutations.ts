import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createMyOrganization } from "@/features/organization/services/organization.service";

interface CreateOrganizationInput {
  name: string;
  document: string;
}

/** Cria a empresa e recarrega tudo, já que todos os dados dependem dela. */
export function useCreateOrganizationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, document }: CreateOrganizationInput) => createMyOrganization(name, document),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
