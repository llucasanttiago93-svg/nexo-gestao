import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { ModuleGate } from "@/app/ModuleGate";
import { PAGE_HELP } from "@/app/page-help";
import { ProtectedRoute } from "@/app/ProtectedRoute";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { protectedRoutes, publicRoutes } from "@/app/routes";
import { AppLayout } from "@/components/layout/AppLayout";
import { CreateOrganization } from "@/pages/onboarding/CreateOrganization";

const redirectToDashboard = <Navigate to="/dashboard" replace />;

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {publicRoutes.map(({ path, element }) => (
          <Route key={path} path={path} element={element} />
        ))}

        <Route path="/" element={redirectToDashboard} />

        <Route
          path="/onboarding"
          element={
            <ProtectedRoute onboarding>
              <CreateOrganization />
            </ProtectedRoute>
          }
        />

        {protectedRoutes.map(({ path, title, element, module, permission, allowWhenInactive }) => (
          <Route
            key={path}
            path={path}
            element={
              <ProtectedRoute>
                <AppLayout currentPage={title} help={PAGE_HELP[path]}>
                  <ErrorBoundary key={path}>
                    <ModuleGate module={module} permission={permission} allowWhenInactive={allowWhenInactive}>
                      {element}
                    </ModuleGate>
                  </ErrorBoundary>
                </AppLayout>
              </ProtectedRoute>
            }
          />
        ))}

        <Route path="*" element={redirectToDashboard} />
      </Routes>
    </BrowserRouter>
  );
}
