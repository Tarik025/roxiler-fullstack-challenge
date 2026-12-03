import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const AppLayout = ({ children }) => {
  const { user, setUser } = useAuth();
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const roleName = user?.role === "OWNER"
    ? "Store owner"
    : user?.role === "ADMIN"
      ? "Admin"
      : "User";

  const navLinkClass = ({ isActive }) => {
    return `border-b-2 px-1 py-2 text-sm ${isActive
      ? "border-white font-semibold text-white"
      : "border-transparent text-white/80 hover:text-white"}`;
  };

  const handleLogout = async () => {
    setError("");

    try {
      await api.post("/auth/logout");
      setUser(null);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Could not log out");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      <header className="bg-blue-700 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
          <span className="text-base font-bold">Store Ratings</span>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            {user?.role === "ADMIN" && (
              <nav className="flex flex-wrap items-center gap-3 text-sm">
                <NavLink className={navLinkClass} end to="/admin">Dashboard</NavLink>
                <NavLink className={navLinkClass} to="/admin/users">Users</NavLink>
                <NavLink className={navLinkClass} to="/admin/stores">Stores</NavLink>
                <NavLink className={navLinkClass} to="/change-password">Password</NavLink>
              </nav>
            )}
            {user?.role === "USER" && (
              <nav className="flex flex-wrap items-center gap-3 text-sm">
                <NavLink className={navLinkClass} to="/stores">Stores</NavLink>
                <NavLink className={navLinkClass} to="/change-password">Password</NavLink>
              </nav>
            )}
            {user?.role === "OWNER" && (
              <nav className="flex flex-wrap items-center gap-3 text-sm">
                <NavLink className={navLinkClass} end to="/owner">Dashboard</NavLink>
                <NavLink className={navLinkClass} to="/owner/ratings">Ratings</NavLink>
                <NavLink className={navLinkClass} to="/change-password">Password</NavLink>
              </nav>
            )}
            <div className="flex flex-wrap items-center gap-x-2 text-sm">
              <span>{user?.email}</span>
              <span>{roleName}</span>
            </div>
            <button
              className="rounded border border-white px-3 py-1.5 text-sm text-white hover:bg-blue-800"
              onClick={handleLogout}
              type="button"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        {error && <p className="mb-4 text-sm text-red-700">{error}</p>}
        {children}
      </main>
    </div>
  );
};

export { AppLayout };
