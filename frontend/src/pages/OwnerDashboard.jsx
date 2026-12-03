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
      <h1 className="mb-1 text-2xl font-semibold text-gray-800">Your stores</h1>
      <p className="mb-4 text-sm text-gray-600">
        {loading ? "Store averages." : `${stores.length} stores assigned to you.`}
      </p>
      {error ? (
        <div className="rounded border border-gray-300 bg-white p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      ) : loading ? (
        <div className="rounded border border-gray-300 bg-white p-4 text-sm text-gray-600">Loading...</div>
      ) : (
        <div className="overflow-x-auto rounded border border-gray-300 bg-white">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="border-b border-gray-300 px-4 py-3 font-semibold">Store</th>
                <th className="border-b border-gray-300 px-4 py-3 font-semibold">Address</th>
                <th className="border-b border-gray-300 px-4 py-3 text-center font-semibold">Average rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr className="hover:bg-gray-50" key={store.id}>
                  <td className="border-b border-gray-200 px-4 py-3">{store.name}</td>
                  <td className="border-b border-gray-200 px-4 py-3 text-gray-600">{store.address}</td>
                  <td className={`border-b border-gray-200 px-4 py-3 text-center ${store.rating === null ? "text-gray-600" : Number(store.rating) >= 4 ? "text-green-700" : Number(store.rating) >= 3 ? "text-amber-700" : "text-red-700"}`}>
                    {store.rating === null ? "No ratings yet" : `${Number(store.rating).toFixed(1)} / 5`}
                  </td>
                </tr>
              ))}
              {stores.length === 0 && (
                <tr><td className="px-4 py-3 text-gray-600" colSpan={3}>No stores found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export { OwnerDashboard };
