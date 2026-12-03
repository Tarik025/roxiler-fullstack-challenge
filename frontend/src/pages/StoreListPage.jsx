import { useEffect, useState } from "react";
import { api } from "../api/client.js";

const StoreListPage = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [ratings, setRatings] = useState({});
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [reloadCount, setReloadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingStoreId, setSavingStoreId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadStores = async () => {
      setLoading(true);
      setError("");
      const params = { sortBy, order };
      if (appliedSearch) params.search = appliedSearch;

      try {
        const response = await api.get("/stores", { params });
        const storeList = response.data.data;
        setStores(storeList);

        const currentRatings = {};
        storeList.forEach((store) => {
          currentRatings[store.id] = store.userRating === null ? "" : String(store.userRating);
        });
        setRatings(currentRatings);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load stores");
      } finally {
        setLoading(false);
      }
    };

    loadStores();
  }, [appliedSearch, order, reloadCount, sortBy]);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setAppliedSearch(search.trim());
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setOrder("asc");
    }
  };

  const handleRatingChange = (storeId, value) => {
    setRatings({ ...ratings, [storeId]: value });
    setMessage("");
  };

  const handleSaveRating = async (store) => {
    const rating = Number(ratings[store.id]);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError("Rating must be from 1 to 5");
      return;
    }

    setSavingStoreId(store.id);
    setError("");
    setMessage("");

    try {
      const response = await api.put(`/stores/${store.id}/rating`, { rating });
      setMessage(response.data.message);
      setReloadCount(reloadCount + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save rating");
    } finally {
      setSavingStoreId(null);
    }
  };

  const sortArrow = (field) => {
    if (sortBy !== field) return "";
    return order === "asc" ? " ↑" : " ↓";
  };

  return (
    <section>
      <h1 className="mb-4 text-xl font-semibold">Stores</h1>
      <form className="mb-4 flex flex-wrap gap-2" onSubmit={handleSearch}>
        <label className="sr-only" htmlFor="store-search">Search stores</label>
        <input
          className="w-full max-w-md rounded border border-gray-300 px-3 py-2 text-sm"
          id="store-search"
          onChange={handleSearchChange}
          placeholder="Search by store name or address"
          value={search}
        />
        <button className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50" type="submit">Search</button>
      </form>
      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mb-3 text-sm text-gray-700">{message}</p>}
      {loading ? <p className="text-sm">Loading...</p> : (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-200 text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                {["name", "address", "rating"].map((field) => (
                  <th className="whitespace-nowrap border-b border-gray-200 px-3 py-2 font-medium" key={field}>
                    <button className="text-left" onClick={() => handleSort(field)} type="button">
                      {field[0].toUpperCase() + field.slice(1)}{sortArrow(field)}
                    </button>
                  </th>
                ))}
                <th className="whitespace-nowrap border-b border-gray-200 px-3 py-2 font-medium">Your rating</th>
                <th className="whitespace-nowrap border-b border-gray-200 px-3 py-2 font-medium">Rate or edit</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr className="align-top" key={store.id}>
                  <td className="border-b border-gray-200 px-3 py-3">{store.name}</td>
                  <td className="border-b border-gray-200 px-3 py-3">{store.address}</td>
                  <td className="whitespace-nowrap border-b border-gray-200 px-3 py-3">
                    {store.rating === null ? "No ratings yet" : Number(store.rating).toFixed(1)}
                  </td>
                  <td className="whitespace-nowrap border-b border-gray-200 px-3 py-3">
                    {store.userRating === null ? "Not rated" : store.userRating}
                  </td>
                  <td className="border-b border-gray-200 px-3 py-3">
                    <div className="flex items-center gap-2">
                      <label className="sr-only" htmlFor={`rating-${store.id}`}>Your rating for {store.name}</label>
                      <select
                        className="rounded border border-gray-300 bg-white px-2 py-1.5"
                        id={`rating-${store.id}`}
                        onChange={(event) => handleRatingChange(store.id, event.target.value)}
                        value={ratings[store.id] ?? ""}
                      >
                        <option value="">Choose</option>
                        {[1, 2, 3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating}</option>)}
                      </select>
                      <button
                        className="whitespace-nowrap rounded bg-blue-700 px-3 py-1.5 text-white hover:bg-blue-800 disabled:opacity-60"
                        disabled={!ratings[store.id] || savingStoreId === store.id}
                        onClick={() => handleSaveRating(store)}
                        type="button"
                      >
                        {savingStoreId === store.id ? "Saving..." : store.userRating === null ? "Save" : "Update"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {stores.length === 0 && (
                <tr><td className="px-3 py-4 text-gray-600" colSpan={5}>No stores found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export { StoreListPage };
