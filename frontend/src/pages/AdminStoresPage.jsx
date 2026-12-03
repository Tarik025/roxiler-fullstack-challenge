import { useEffect, useState } from "react";
import { api } from "../api/client.js";

const AdminStoresPage = () => {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "" });
  const [appliedFilters, setAppliedFilters] = useState({ name: "", email: "", address: "" });
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [reloadCount, setReloadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setListError("");
      const params = { sortBy, order };

      if (appliedFilters.name) params.name = appliedFilters.name;
      if (appliedFilters.email) params.email = appliedFilters.email;
      if (appliedFilters.address) params.address = appliedFilters.address;

      try {
        const [storesResponse, ownersResponse] = await Promise.all([
          api.get("/admin/stores", { params }),
          api.get("/admin/users", { params: { role: "OWNER", sortBy: "name", order: "asc" } }),
        ]);
        setStores(storesResponse.data.data);
        setOwners(ownersResponse.data.data);
      } catch (err) {
        setListError(err.response?.data?.message || "Could not load stores");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [appliedFilters, order, reloadCount, sortBy]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();
    setAppliedFilters({
      name: filters.name.trim(),
      email: filters.email.trim(),
      address: filters.address.trim(),
    });
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setOrder("asc");
    }
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setFormErrors({ ...formErrors, [name]: "" });
    setFormError("");
    setMessage("");
  };

  const handleCreateStore = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const address = form.address.trim();

    if (!name) {
      nextErrors.name = "Name is required";
    } else if (name.length < 20 || name.length > 60) {
      nextErrors.name = "Name must be 20 to 60 characters";
    }

    if (!email) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email";
    }

    if (!address) {
      nextErrors.address = "Address is required";
    } else if (address.length > 400) {
      nextErrors.address = "Address must be 400 characters or fewer";
    }

    if (!form.ownerId) {
      nextErrors.ownerId = "Select a store owner";
    }

    setFormErrors(nextErrors);
    setFormError("");
    setMessage("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSaving(true);

    try {
      const response = await api.post("/admin/stores", {
        name,
        email: email.toLowerCase(),
        address,
        ownerId: Number(form.ownerId),
      });
      setMessage(response.data.message);
      setForm({ name: "", email: "", address: "", ownerId: "" });
      setReloadCount(reloadCount + 1);
    } catch (err) {
      const serverErrors = err.response?.data?.errors || [];
      const fieldErrors = {};

      serverErrors.forEach((item) => {
        if (!fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message;
        }
      });

      setFormErrors(fieldErrors);
      setFormError(err.response?.data?.message || "Could not create store");
    } finally {
      setSaving(false);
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
    <section className="space-y-6">
      <div>
        <h1 className="mb-1 text-2xl font-semibold text-gray-800">Stores</h1>
        <p className="mb-4 text-sm text-gray-600">Add stores and find existing ones.</p>
        <form className="grid gap-4 rounded border border-gray-300 bg-white p-4 sm:grid-cols-2" onSubmit={handleCreateStore} noValidate>
          <h2 className="text-base font-semibold sm:col-span-2">Add a store</h2>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="store-name">Name</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="store-name" maxLength={60} name="name" onChange={handleFormChange} value={form.name} />
            {formErrors.name && <p className="mt-1 text-sm text-red-700">{formErrors.name}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="store-email">Email</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="store-email" name="email" onChange={handleFormChange} type="email" value={form.email} />
            {formErrors.email && <p className="mt-1 text-sm text-red-700">{formErrors.email}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="store-address">Address</label>
            <textarea className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="store-address" maxLength={400} name="address" onChange={handleFormChange} rows={2} value={form.address} />
            {formErrors.address && <p className="mt-1 text-sm text-red-700">{formErrors.address}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="store-owner">Store owner</label>
            <select className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="store-owner" name="ownerId" onChange={handleFormChange} value={form.ownerId}>
              <option value="">Select an owner</option>
              {owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.name} ({owner.email})</option>)}
            </select>
            {formErrors.ownerId && <p className="mt-1 text-sm text-red-700">{formErrors.ownerId}</p>}
            {owners.length === 0 && <p className="mt-1 text-sm text-gray-600">No store owners found.</p>}
          </div>
          <div className="flex items-end">
            <button className="rounded border border-blue-700 bg-blue-700 px-4 py-2 text-sm text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:border-blue-400 disabled:bg-blue-400" disabled={saving || owners.length === 0} type="submit">
              {saving ? "Adding..." : "Add store"}
            </button>
          </div>
          {formError && <p className="text-sm text-red-700 sm:col-span-2">{formError}</p>}
          {message && <p className="text-sm text-gray-700 sm:col-span-2">{message}</p>}
        </form>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">Store list</h2>
        <form className="mb-4 grid gap-4 rounded border border-gray-300 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={handleApplyFilters}>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="filter-store-name">Name</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="filter-store-name" name="name" onChange={handleFilterChange} value={filters.name} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="filter-store-email">Email</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="filter-store-email" name="email" onChange={handleFilterChange} value={filters.email} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="filter-store-address">Address</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="filter-store-address" name="address" onChange={handleFilterChange} value={filters.address} />
          </div>
          <div className="flex items-end">
            <button className="rounded border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-50" type="submit">Apply filters</button>
          </div>
        </form>
        {listError && <div className="mb-4 rounded border border-gray-300 bg-white p-4 text-sm text-red-700">{listError}</div>}
        {loading ? <div className="rounded border border-gray-300 bg-white p-4 text-sm text-gray-600">Loading...</div> : (
          <div className="overflow-x-auto rounded border border-gray-300 bg-white">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  {["name", "email", "address", "rating"].map((field) => (
                    <th className="whitespace-nowrap border-b border-gray-300 px-4 py-3 font-semibold" key={field}>
                      <button className="cursor-pointer text-left" onClick={() => handleSort(field)} type="button">
                        {field[0].toUpperCase() + field.slice(1)}{sortArrow(field)}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stores.map((store) => (
                  <tr className="hover:bg-gray-50" key={store.id}>
                    <td className="border-b border-gray-200 px-4 py-3">{store.name}</td>
                    <td className="border-b border-gray-200 px-4 py-3">{store.email}</td>
                    <td className="border-b border-gray-200 px-4 py-3">{store.address}</td>
                    <td className={`border-b border-gray-200 px-4 py-3 text-center ${store.rating === null ? "text-gray-600" : Number(store.rating) >= 4 ? "text-green-700" : Number(store.rating) >= 3 ? "text-amber-700" : "text-red-700"}`}>
                      {store.rating === null ? "No ratings yet" : `${Number(store.rating).toFixed(1)} / 5`}
                    </td>
                  </tr>
                ))}
                {stores.length === 0 && (
                  <tr><td className="px-4 py-3 text-gray-600" colSpan={4}>No stores found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export { AdminStoresPage };
