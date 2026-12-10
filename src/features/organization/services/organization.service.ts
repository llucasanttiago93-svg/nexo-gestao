import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import {
  createOrganizationForCurrentUser,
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
      "Sua conta ainda não está ligada a nenhuma empresa. Peça um convite a quem administra o sistema.",
    );
  }

  return organization;
}

export async function getCurrentOrganizationMember(): Promise<OrganizationMember> {
  const member = await findFirstOrganizationMember(await getCurrentUserId());

  if (!member) {
    throw new Error(
      "Sua conta ainda não está ligada a nenhuma empresa. Peça um convite a quem administra o sistema.",
    );
  }

  return member;
}

/**
 * Empresa de cada usuário já descoberta nesta sessão. Só guarda quando acha uma
 * empresa: quem ainda não tem (onboarding) volta a consultar o banco.
 */
const organizationIdByUser = new Map<string, string>();

async function findCachedOrganizationId(userId: string): Promise<string | null> {
  const cached = organizationIdByUser.get(userId);
  if (cached) return cached;

  const organizationId = await findOrganizationIdByMember(userId);
  if (organizationId) organizationIdByUser.set(userId, organizationId);

  return organizationId;
}

/**
 * Organização atual: o primeiro vínculo do usuário em `organization_members`,
 * o mesmo critério da função `get_user_organization_id()` usada pelo RLS no banco.
 */
export async function getCurrentOrganizationId(): Promise<string> {
  const organizationId = await findCachedOrganizationId(await getCurrentUserId());

  if (!organizationId) {
    throw new Error("Sua conta ainda não está ligada a nenhuma empresa. Peça um convite a quem administra o sistema.");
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

/** O usuário logado já faz parte de alguma empresa? */
export async function hasOrganization(): Promise<boolean> {
  return (await findOrganizationIdByMember(await getCurrentUserId())) !== null;
}

/** Regra: nome com pelo menos 2 letras; documento opcional, só números. */
export async function createMyOrganization(name: string, document: string): Promise<string> {
  const cleanName = name.trim();

  if (cleanName.length < 2) {
    throw new Error("Informe o nome da empresa.");
  }

  const digits = document.replace(/\D/g, "");

  return createOrganizationForCurrentUser(cleanName, digits || null);
}
