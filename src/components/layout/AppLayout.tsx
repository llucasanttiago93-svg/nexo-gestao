import { useEffect, useState } from "react";

import { BackLink } from "@/components/layout/BackLink";
import { Header } from "@/components/layout/Header";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { useStoredState } from "@/hooks/useStoredState";

interface AppLayoutProps {
  children: React.ReactNode;
  /** Nome da tela, mostrado na aba do navegador ("Pedidos · Nexo"). */
  currentPage: string;
}

export function AppLayout({ children, currentPage }: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useStoredState("nexo:menu-recolhido", false);

  useEffect(() => {
    document.title = currentPage ? `${currentPage} · Nexo` : "Nexo Gestão";
  }, [currentPage]);

  return (
    <div className="min-h-dvh bg-[var(--color-background)]">
      <div className="flex min-h-dvh">
        <div className="contents print:hidden">
          <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="contents print:hidden">
            <Header onMenuClick={() => setMobileMenuOpen(true)} />
          </div>

          <main className="min-w-0 flex-1 overflow-x-hidden">
            <div className="mx-auto w-full max-w-[1600px] px-3 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-5 md:pb-6 lg:px-8 lg:pt-6 lg:pb-8">
              <BackLink />
              {children}
            </div>
          </main>
        </div>
      </div>

      <div className="contents print:hidden">
        <MobileTabBar onMoreClick={() => setMobileMenuOpen(true)} />
      </div>

      <MobileMenu open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </div>
  );
}
