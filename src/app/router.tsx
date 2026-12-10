import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { ProtectedRoute } from "@/app/ProtectedRoute";
import { protectedRoutes, publicRoutes } from "@/app/routes";
import { AppLayout } from "@/components/layout/AppLayout";

const redirectToDashboard = <Navigate to="/dashboard" replace />;

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {publicRoutes.map(({ path, element }) => (
          <Route key={path} path={path} element={element} />
        ))}

        <Route path="/" element={redirectToDashboard} />

        {protectedRoutes.map(({ path, title, element }) => (
          <Route
            key={path}
            path={path}
            element={
              <ProtectedRoute>
                <AppLayout currentPage={title}>{element}</AppLayout>
              </ProtectedRoute>
            }
          />
        ))}

        <Route path="*" element={redirectToDashboard} />
      </Routes>
    </BrowserRouter>
  );
}
