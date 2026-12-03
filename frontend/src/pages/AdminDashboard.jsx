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
    return <p className="text-sm">Loading...</p>;
  }

  if (error) {
    return <p className="text-sm text-red-700">{error}</p>;
  }

  return (
    <section>
      <h1 className="mb-5 text-xl font-semibold">Admin dashboard</h1>
      <dl className="grid grid-cols-3 gap-4 border-y border-gray-200 py-4 text-sm">
        <div>
          <dt className="text-gray-600">Users</dt>
          <dd className="mt-1 text-lg font-medium">{totals.users}</dd>
        </div>
        <div>
          <dt className="text-gray-600">Stores</dt>
          <dd className="mt-1 text-lg font-medium">{totals.stores}</dd>
        </div>
        <div>
          <dt className="text-gray-600">Ratings</dt>
          <dd className="mt-1 text-lg font-medium">{totals.ratings}</dd>
        </div>
      </dl>
    </section>
  );
};

export { AdminDashboard };
