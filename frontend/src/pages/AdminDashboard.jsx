import { useEffect, useState } from "react";
import { api } from "../api/client.js";

const AdminDashboard = () => {
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTotals = async () => {
      try {
        const response = await api.get("/admin/dashboard");
        setTotals(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load dashboard totals");
      } finally {
        setLoading(false);
      }
    };

    loadTotals();
  }, []);

  if (loading) {
    return <div className="rounded border border-gray-300 bg-white p-4 text-sm text-gray-600">Loading...</div>;
  }

  if (error) {
    return (
      <div className="rounded border border-gray-300 bg-white p-4">
        <p className="text-sm text-red-700">{error}</p>
      </div>
    );
  }

  return (
    <section>
      <h1 className="mb-1 text-2xl font-semibold text-gray-800">Admin dashboard</h1>
      <p className="mb-4 text-sm text-gray-600">Totals across the system.</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded border border-gray-300 bg-white p-4">
          <p className="text-3xl font-semibold text-gray-800">{totals.users}</p>
          <p className="mt-1 text-sm text-gray-600">Users</p>
        </div>
        <div className="rounded border border-gray-300 bg-white p-4">
          <p className="text-3xl font-semibold text-gray-800">{totals.stores}</p>
          <p className="mt-1 text-sm text-gray-600">Stores</p>
        </div>
        <div className="rounded border border-gray-300 bg-white p-4">
          <p className="text-3xl font-semibold text-gray-800">{totals.ratings}</p>
          <p className="mt-1 text-sm text-gray-600">Ratings</p>
        </div>
      </div>
    </section>
  );
};

export { AdminDashboard };
