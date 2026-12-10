export const subscriptionKeys = {
  all: ["subscription"] as const,
  access: () => [...subscriptionKeys.all, "access"] as const,
  plans: () => [...subscriptionKeys.all, "plans"] as const,
};
