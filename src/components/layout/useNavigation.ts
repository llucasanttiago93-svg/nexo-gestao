import { FOOTER_NAVIGATION, MAIN_NAVIGATION, type NavigationItem } from "@/app/navigation";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

/** Menu filtrado pelos módulos do plano da empresa e pelo papel do usuário. */
export function useNavigation() {
  const { canAccess } = useModuleAccess();
  const { can } = usePermissions();
  const isVisible = (item: NavigationItem) => canAccess(item.module) && can(item.permission);

  const sections = MAIN_NAVIGATION.map((section) => ({
    ...section,
    items: section.items.filter(isVisible),
  })).filter((section) => section.items.length > 0);

  return { sections, footer: FOOTER_NAVIGATION.filter(isVisible) };
}
