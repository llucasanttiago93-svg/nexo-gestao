export const usersQueryKeys = {
  all: ["users"] as const,

  organization: (organizationId: string) =>
    ["users", "organization", organizationId] as const,
};

export const userRolesQueryKeys = {
  all: ["user-roles"] as const,
};
