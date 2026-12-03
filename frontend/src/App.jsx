import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { AdminDashboard } from "./pages/AdminDashboard.jsx";
import { AdminStoresPage } from "./pages/AdminStoresPage.jsx";
import { AdminUsersPage } from "./pages/AdminUsersPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { SignupPage } from "./pages/SignupPage.jsx";
import { StoreListPage } from "./pages/StoreListPage.jsx";
import { UserDetailsPage } from "./pages/UserDetailsPage.jsx";
import { ChangePasswordPage } from "./pages/ChangePasswordPage.jsx";
import { OwnerDashboard } from "./pages/OwnerDashboard.jsx";
import { OwnerRatingsPage } from "./pages/OwnerRatingsPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";

const HomePage = () => {
  const { user } = useAuth();

  if (user.role === "ADMIN") {
    return <Navigate to="/admin" replace />;
  }

  if (user.role === "USER") {
    return <Navigate to="/stores" replace />;
  }

  if (user.role === "OWNER") {
    return <Navigate to="/owner" replace />;
  }

  return (
    <AppLayout>
      <p className="text-sm">No page is available for this account.</p>
    </AppLayout>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/change-password"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "OWNER", "USER"]}>
              <AppLayout><ChangePasswordPage /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/stores"
          element={
            <ProtectedRoute allowedRoles={["USER"]}>
              <AppLayout><StoreListPage /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner"
          element={
            <ProtectedRoute allowedRoles={["OWNER"]}>
              <AppLayout><OwnerDashboard /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/ratings"
          element={
            <ProtectedRoute allowedRoles={["OWNER"]}>
              <AppLayout><OwnerRatingsPage /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AppLayout><AdminDashboard /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AppLayout><AdminUsersPage /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users/:userId"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AppLayout><UserDetailsPage /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/stores"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AppLayout><AdminStoresPage /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export { App };
