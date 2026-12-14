import { useState } from "react";

import { PageHelpBar } from "@/components/layout/PageHelpBar";
import { Header } from "@/components/layout/Header";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { Sidebar } from "@/components/layout/Sidebar";

interface AppLayoutProps {
  children: React.ReactNode;
  currentPage: string;
  /** Explicação curta da tela ("Como funciona esta tela"). */
  help?: string[];
}

export function AppLayout({
  children,
  currentPage,
  help,
}: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  return (
    <div className="min-h-dvh bg-[var(--color-background)]">
      <div className="flex min-h-dvh">
        <div className="contents print:hidden">
          <Sidebar />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="contents print:hidden">
            <Header onMenuClick={() => setMobileMenuOpen(true)} />
          </div>

          <main className="min-w-0 flex-1 overflow-x-hidden">
            <div className="mx-auto w-full max-w-[1600px] px-3 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-6 md:pb-6 lg:p-8">
              <div className="print:hidden">
                <PageHelpBar currentPage={currentPage} help={help} />
              </div>

              {children}
            </div>
          </main>
        </div>
      </div>

      <div className="contents print:hidden">
        <MobileTabBar onMoreClick={() => setMobileMenuOpen(true)} />
      </div>

      <MobileMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </div>
  );
}