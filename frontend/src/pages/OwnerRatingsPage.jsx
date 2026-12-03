import { useEffect, useState } from "react";
import { api } from "../api/client.js";

const OwnerRatingsPage = () => {
  const [ratings, setRatings] = useState([]);
  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRatings = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/owner/ratings", {
          params: { sortBy, order },
        });
        setRatings(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load ratings");
      } finally {
        setLoading(false);
      }
    };

    loadRatings();
  }, [order, sortBy]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setOrder("asc");
    }
  };

  const sortArrow = (field) => {
    if (sortBy !== field) return "";
    return order === "asc" ? " ↑" : " ↓";
  };

  return (
    <section>
      <h1 className="mb-4 text-xl font-semibold">Customer ratings</h1>
      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
      {loading ? <p className="text-sm">Loading...</p> : (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-200 text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                {["name", "email"].map((field) => (
                  <th className="whitespace-nowrap border-b border-gray-200 px-3 py-2 font-medium" key={field}>
                    <button className="text-left" onClick={() => handleSort(field)} type="button">
                      Customer {field === "name" ? "name" : "email"}{sortArrow(field)}
                    </button>
                  </th>
                ))}
                <th className="border-b border-gray-200 px-3 py-2 font-medium">Store</th>
                <th className="whitespace-nowrap border-b border-gray-200 px-3 py-2 font-medium">
                  <button className="text-left" onClick={() => handleSort("rating")} type="button">
                    Rating{sortArrow("rating")}
                  </button>
                </th>
                <th className="whitespace-nowrap border-b border-gray-200 px-3 py-2 font-medium">
                  <button className="text-left" onClick={() => handleSort("date")} type="button">
                    Last updated{sortArrow("date")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {ratings.map((item) => (
                <tr key={item.id}>
                  <td className="border-b border-gray-200 px-3 py-3">{item.user.name}</td>
                  <td className="border-b border-gray-200 px-3 py-3">{item.user.email}</td>
                  <td className="border-b border-gray-200 px-3 py-3">{item.store.name}</td>
                  <td className="border-b border-gray-200 px-3 py-3">{item.rating}</td>
                  <td className="whitespace-nowrap border-b border-gray-200 px-3 py-3">
                    {new Date(item.updatedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {ratings.length === 0 && (
                <tr><td className="px-3 py-4 text-gray-600" colSpan={5}>No ratings yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export { OwnerRatingsPage };
