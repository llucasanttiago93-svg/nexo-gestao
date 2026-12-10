import { BrandMark } from "@/components/layout/BrandMark";
import { NavigationFooter, NavigationList } from "@/components/layout/NavigationList";

/** Menu lateral fixo (telas grandes). */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] lg:flex">
      <div className="flex h-16 items-center border-b border-[var(--color-border)] px-6">
        <BrandMark />
      </div>

      <NavigationList />
      <NavigationFooter />
    </aside>
  );
}
