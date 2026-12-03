import { useEffect, useState } from "react";
import { api } from "../api/client.js";

const OwnerDashboard = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStores = async () => {
      try {
        const response = await api.get("/owner/dashboard");
        setStores(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load stores");
      } finally {
        setLoading(false);
      }
    };

    loadStores();
  }, []);

  return (
    <section>
      <h1 className="mb-4 text-xl font-semibold">Your stores</h1>
      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
      {loading ? <p className="text-sm">Loading...</p> : (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-200 text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border-b border-gray-200 px-3 py-2 font-medium">Store</th>
                <th className="border-b border-gray-200 px-3 py-2 font-medium">Address</th>
                <th className="border-b border-gray-200 px-3 py-2 font-medium">Average rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id}>
                  <td className="border-b border-gray-200 px-3 py-3">{store.name}</td>
                  <td className="border-b border-gray-200 px-3 py-3">{store.address}</td>
                  <td className="border-b border-gray-200 px-3 py-3">
                    {store.rating === null ? "No ratings yet" : Number(store.rating).toFixed(1)}
                  </td>
                </tr>
              ))}
              {stores.length === 0 && (
                <tr><td className="px-3 py-4 text-gray-600" colSpan={3}>No stores found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export { OwnerDashboard };
