import { FOOTER_NAVIGATION, MAIN_NAVIGATION } from "@/app/navigation";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

/** Menu filtrado pelos módulos do plano da empresa. */
export function useNavigation() {
  const { canAccess } = useModuleAccess();

  const sections = MAIN_NAVIGATION.map((section) => ({
    ...section,
    items: section.items.filter((item) => canAccess(item.module)),
  })).filter((section) => section.items.length > 0);

  return {
    sections,
    footer: FOOTER_NAVIGATION.filter((item) => canAccess(item.module)),
  };
}
