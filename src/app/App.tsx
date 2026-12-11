import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import { useErrorReporting } from "@/features/system-errors/hooks/useErrorReporting";

export function App() {
  useErrorReporting();

  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
