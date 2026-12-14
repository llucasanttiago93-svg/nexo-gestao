export const posQueryKeys = {
  all: ["pos"] as const,
  openSession: () => [...posQueryKeys.all, "open-session"] as const,
  details: (sessionId: string) => [...posQueryKeys.all, "details", sessionId] as const,
  credit: (customerId: string) => [...posQueryKeys.all, "credit", customerId] as const,
  recent: () => [...posQueryKeys.all, "recent"] as const,
};
