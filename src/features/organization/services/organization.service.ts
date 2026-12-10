import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import {
  findFirstOrganization,
  findFirstOrganizationMember,
  findOrganizationIdByMember,
} from "@/features/organization/repositories/organization.repository";

import type {
  Organization,
  OrganizationMember,
  TenantScope,
} from "@/features/organization/organization.types";

export async function getCurrentOrganization(): Promise<Organization> {
  const organization = await findFirstOrganization();

  if (!organization) {
    throw new Error(
      "Nenhuma organização foi encontrada para o usuário autenticado.",
    );
  }

  return organization;
}

export async function getCurrentOrganizationMember(): Promise<OrganizationMember> {
  const member = await findFirstOrganizationMember();

  if (!member) {
    throw new Error(
      "O usuário autenticado não possui vínculo com uma organização.",
    );
  }

  return member;
}

/**
 * Organização atual: o primeiro vínculo do usuário em `organization_members`,
 * o mesmo critério da função `get_user_organization_id()` usada pelo RLS no banco.
 */
export async function getCurrentOrganizationId(): Promise<string> {
  const organizationId = await findOrganizationIdByMember(await getCurrentUserId());

  if (!organizationId) {
    throw new Error("O usuário autenticado não possui vínculo com uma organização.");
  }

  return organizationId;
}

/** Usuário logado + organização atual: o escopo de toda consulta de dados da empresa. */
export async function getTenantScope(): Promise<TenantScope> {
  return {
    userId: await getCurrentUserId(),
    organizationId: await getCurrentOrganizationId(),
  };
}
