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

  return (
    <section>
      <h1 className="mb-1 text-2xl font-semibold text-gray-800">Stores</h1>
      <p className="mb-4 text-sm text-gray-600">Search for a store and rate it from 1 to 5.</p>
      <form className="mb-4 flex flex-wrap items-end gap-3 rounded border border-gray-300 bg-white p-4" onSubmit={handleSearch}>
        <div className="min-w-48 flex-1">
          <label className="mb-1 block text-sm font-medium" htmlFor="store-search">Search stores</label>
          <input
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            id="store-search"
            onChange={handleSearchChange}
            placeholder="Name or address"
            value={search}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="store-sort">Sort by</label>
          <select
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            id="store-sort"
            onChange={(event) => handleSort(event.target.value)}
            value={sortBy}
          >
            <option value="name">Name</option>
            <option value="address">Address</option>
            <option value="rating">Rating</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="store-order">Order</label>
          <select
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            id="store-order"
            onChange={(event) => setOrder(event.target.value)}
            value={order}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
        <button className="rounded border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-50" type="submit">Search</button>
      </form>
      {message && <p className="mb-4 text-sm text-gray-700">{message}</p>}
      {error ? (
        <div className="rounded border border-gray-300 bg-white p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      ) : loading ? (
        <div className="rounded border border-gray-300 bg-white p-4 text-sm text-gray-600">Loading...</div>
      ) : stores.length === 0 ? (
        <div className="rounded border border-gray-300 bg-white p-4 text-sm text-gray-600">No stores found.</div>
      ) : (
        <div className="space-y-4">
          {stores.map((store) => (
            <article className="rounded border border-gray-300 bg-white p-4" key={store.id}>
              <h2 className="mb-1 font-semibold text-gray-800">{store.name}</h2>
              <p className="mb-3 text-sm text-gray-600">{store.address}</p>
              <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                <p>
                  Overall rating:{" "}
                  <span className={`font-medium ${store.rating === null ? "text-gray-600" : Number(store.rating) >= 4 ? "text-green-700" : Number(store.rating) >= 3 ? "text-amber-700" : "text-red-700"}`}>
                    {store.rating === null ? "No ratings yet" : `${Number(store.rating).toFixed(1)} / 5`}
                  </span>
                </p>
                <p>
                  Your rating:{" "}
                  <span className={`font-medium ${store.userRating === null ? "text-gray-600" : store.userRating >= 4 ? "text-green-700" : store.userRating === 3 ? "text-amber-700" : "text-red-700"}`}>
                    {store.userRating === null ? "Not rated yet" : `${store.userRating} / 5`}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium" htmlFor={`rating-${store.id}`}>Select a rating</label>
                  <select
                    className="rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    id={`rating-${store.id}`}
                    onChange={(event) => handleRatingChange(store.id, event.target.value)}
                    value={ratings[store.id] ?? ""}
                  >
                    <option value="">Choose</option>
                    {[1, 2, 3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating}</option>)}
                  </select>
                </div>
                <button
                  className="rounded border border-blue-700 bg-blue-700 px-4 py-2 text-sm text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:border-blue-400 disabled:bg-blue-400"
                  disabled={!ratings[store.id] || savingStoreId === store.id}
                  onClick={() => handleSaveRating(store)}
                  type="button"
                >
                  {savingStoreId === store.id ? "Saving..." : store.userRating === null ? "Save" : "Update"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export { StoreListPage };
