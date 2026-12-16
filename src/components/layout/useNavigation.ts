import { useLocation } from "react-router-dom";

import {
  ACCOUNT_NAVIGATION,
  findActivePath,
  FOOTER_NAVIGATION,
  MAIN_NAVIGATION,
  MOBILE_TAB_PATHS,
  type NavigationItem,
} from "@/app/navigation";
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

  const visibleItems = sections.flatMap((section) => section.items);
  const tabs = MOBILE_TAB_PATHS
    .map((path) => visibleItems.find((item) => item.to === path))
    .filter((item): item is NavigationItem => Boolean(item))
    .slice(0, 4);

  return {
    sections,
    /** Rodapé do menu lateral (Equipe, Configurações). */
    footer: FOOTER_NAVIGATION.filter(isVisible),
    /** Menu do usuário, no canto de cima (Assinatura, Histórico...). */
    account: ACCOUNT_NAVIGATION.filter(isVisible),
    tabs,
  };
}

/** Caminho do item destacado, considerando o menu todo (principal, equipe/configurações e menu do usuário). */
export function useActivePath() {
  const { pathname } = useLocation();
  const { sections, footer, account } = useNavigation();
  const paths = [...sections.flatMap((section) => section.items), ...footer, ...account].map((item) => item.to);
  return findActivePath(pathname, paths);
}
