export const subscriptionKeys = {
  all: ["subscription"] as const,
  access: () => [...subscriptionKeys.all, "access"] as const,
  usage: () => [...subscriptionKeys.all, "usage"] as const,
  plans: () => [...subscriptionKeys.all, "plans"] as const,
};
