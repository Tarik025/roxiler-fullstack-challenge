import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const AppLayout = ({ children }) => {
  const { user, setUser } = useAuth();
  const [error, setError] = useState("");
  const navigate = useNavigate();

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
    <div className="min-h-screen bg-white text-gray-800">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <span className="text-sm font-medium">Store Ratings</span>
          <div className="flex items-center gap-4">
            {user?.role === "ADMIN" && (
              <nav className="flex items-center gap-3 text-sm">
                <Link className="text-blue-700 underline" to="/admin">Dashboard</Link>
                <Link className="text-blue-700 underline" to="/admin/users">Users</Link>
                <Link className="text-blue-700 underline" to="/admin/stores">Stores</Link>
                <Link className="text-blue-700 underline" to="/change-password">Password</Link>
              </nav>
            )}
            {user?.role === "USER" && (
              <nav className="flex items-center gap-3 text-sm">
                <Link className="text-blue-700 underline" to="/stores">Stores</Link>
                <Link className="text-blue-700 underline" to="/change-password">Password</Link>
              </nav>
            )}
            {user?.role === "OWNER" && (
              <nav className="flex items-center gap-3 text-sm">
                <Link className="text-blue-700 underline" to="/owner">Dashboard</Link>
                <Link className="text-blue-700 underline" to="/owner/ratings">Ratings</Link>
                <Link className="text-blue-700 underline" to="/change-password">Password</Link>
              </nav>
            )}
            <span className="hidden text-sm sm:inline">{user?.email}</span>
            <button
              className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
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
