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
    const active = sortBy === field;
    const arrow = active ? order === "asc" ? "↑" : "↓" : "↕";

    return (
      <span className={active ? "ml-1 text-blue-700" : "ml-1 text-gray-400"}>
        {arrow}
      </span>
    );
  };

  return (
    <section>
      <h1 className="mb-1 text-2xl font-semibold text-gray-800">Customer ratings</h1>
      <p className="mb-4 text-sm text-gray-600">
        {loading ? "Ratings for your stores." : `${ratings.length} ratings for your stores.`}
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
                {["name", "email"].map((field) => (
                  <th className="whitespace-nowrap border-b border-gray-300 px-4 py-3 font-semibold" key={field}>
                    <button className="cursor-pointer text-left" onClick={() => handleSort(field)} type="button">
                      Customer {field === "name" ? "name" : "email"}{sortArrow(field)}
                    </button>
                  </th>
                ))}
                <th className="border-b border-gray-300 px-4 py-3 font-semibold">Store</th>
                <th className="whitespace-nowrap border-b border-gray-300 px-4 py-3 text-center font-semibold">
                  <button className="cursor-pointer text-left" onClick={() => handleSort("rating")} type="button">
                    Rating{sortArrow("rating")}
                  </button>
                </th>
                <th className="whitespace-nowrap border-b border-gray-300 px-4 py-3 font-semibold">
                  <button className="cursor-pointer text-left" onClick={() => handleSort("date")} type="button">
                    Last updated{sortArrow("date")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {ratings.map((item) => (
                <tr className="hover:bg-gray-50" key={item.id}>
                  <td className="border-b border-gray-200 px-4 py-3">{item.user.name}</td>
                  <td className="border-b border-gray-200 px-4 py-3">{item.user.email}</td>
                  <td className="border-b border-gray-200 px-4 py-3">{item.store.name}</td>
                  <td className={`border-b border-gray-200 px-4 py-3 text-center ${item.rating >= 4 ? "text-green-700" : item.rating === 3 ? "text-amber-700" : "text-red-700"}`}>
                    {item.rating} / 5
                  </td>
                  <td className="whitespace-nowrap border-b border-gray-200 px-4 py-3">
                    {new Date(item.updatedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
              {ratings.length === 0 && (
                <tr><td className="px-4 py-3 text-gray-600" colSpan={5}>No ratings yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export { OwnerRatingsPage };
