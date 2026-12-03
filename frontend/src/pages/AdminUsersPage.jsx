import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [appliedFilters, setAppliedFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [reloadCount, setReloadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "", role: "USER" });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      setListError("");
      const params = { sortBy, order };

      if (appliedFilters.name) params.name = appliedFilters.name;
      if (appliedFilters.email) params.email = appliedFilters.email;
      if (appliedFilters.address) params.address = appliedFilters.address;
      if (appliedFilters.role) params.role = appliedFilters.role;

      try {
        const response = await api.get("/admin/users", { params });
        setUsers(response.data.data);
      } catch (err) {
        setListError(err.response?.data?.message || "Could not load users");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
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
      role: filters.role,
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

  const handleCreateUser = async (event) => {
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

    if (!form.password) {
      nextErrors.password = "Password is required";
    } else if (form.password.length < 8 || form.password.length > 16) {
      nextErrors.password = "Password must be 8 to 16 characters";
    } else if (!/[A-Z]/.test(form.password)) {
      nextErrors.password = "Password must include an uppercase letter";
    } else if (!/[^A-Za-z0-9]/.test(form.password)) {
      nextErrors.password = "Password must include a special character";
    }

    setFormErrors(nextErrors);
    setFormError("");
    setMessage("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSaving(true);

    try {
      const response = await api.post("/admin/users", {
        name,
        email: email.toLowerCase(),
        address,
        password: form.password,
        role: form.role,
      });
      setMessage(response.data.message);
      setForm({ name: "", email: "", address: "", password: "", role: "USER" });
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
      setFormError(err.response?.data?.message || "Could not create user");
    } finally {
      setSaving(false);
    }
  };

  const handleUserRowKeyDown = (event, userId) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      navigate(`/admin/users/${userId}`);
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
        <h1 className="mb-1 text-2xl font-semibold text-gray-800">Users</h1>
        <p className="mb-4 text-sm text-gray-600">Add accounts or find an existing user.</p>
        <form className="grid gap-4 rounded border border-gray-300 bg-white p-4 sm:grid-cols-2" onSubmit={handleCreateUser} noValidate>
          <h2 className="text-base font-semibold sm:col-span-2">Add a user</h2>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="user-name">Name</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="user-name" maxLength={60} name="name" onChange={handleFormChange} value={form.name} />
            {formErrors.name && <p className="mt-1 text-sm text-red-700">{formErrors.name}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="user-email">Email</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="user-email" name="email" onChange={handleFormChange} type="email" value={form.email} />
            {formErrors.email && <p className="mt-1 text-sm text-red-700">{formErrors.email}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="user-address">Address</label>
            <textarea className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="user-address" maxLength={400} name="address" onChange={handleFormChange} rows={2} value={form.address} />
            {formErrors.address && <p className="mt-1 text-sm text-red-700">{formErrors.address}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="user-password">Password</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="user-password" name="password" onChange={handleFormChange} type="password" value={form.password} />
            {formErrors.password && <p className="mt-1 text-sm text-red-700">{formErrors.password}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="user-role">Role</label>
            <select className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="user-role" name="role" onChange={handleFormChange} value={form.role}>
              <option value="USER">USER</option>
              <option value="OWNER">OWNER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="rounded border border-blue-700 bg-blue-700 px-4 py-2 text-sm text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:border-blue-400 disabled:bg-blue-400" disabled={saving} type="submit">
              {saving ? "Adding..." : "Add user"}
            </button>
          </div>
          {formError && <p className="text-sm text-red-700 sm:col-span-2">{formError}</p>}
          {message && <p className="text-sm text-gray-700 sm:col-span-2">{message}</p>}
        </form>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">User list</h2>
        <form className="mb-4 grid gap-4 rounded border border-gray-300 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5" onSubmit={handleApplyFilters}>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="filter-user-name">Name</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="filter-user-name" name="name" onChange={handleFilterChange} value={filters.name} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="filter-user-email">Email</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="filter-user-email" name="email" onChange={handleFilterChange} value={filters.email} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="filter-user-address">Address</label>
            <input className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="filter-user-address" name="address" onChange={handleFilterChange} value={filters.address} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="filter-user-role">Role</label>
            <select className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" id="filter-user-role" name="role" onChange={handleFilterChange} value={filters.role}>
              <option value="">All roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="OWNER">OWNER</option>
              <option value="USER">USER</option>
            </select>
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
                  {["name", "email", "address", "role"].map((field) => (
                    <th className="whitespace-nowrap border-b border-gray-300 px-4 py-3 font-semibold" key={field}>
                      <button className="cursor-pointer text-left" onClick={() => handleSort(field)} type="button">
                        {field[0].toUpperCase() + field.slice(1)}{sortArrow(field)}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    aria-label={`Open details for ${user.name}`}
                    className="cursor-pointer hover:bg-gray-50 focus:bg-gray-50"
                    key={user.id}
                    onClick={() => navigate(`/admin/users/${user.id}`)}
                    onKeyDown={(event) => handleUserRowKeyDown(event, user.id)}
                    role="link"
                    tabIndex={0}
                  >
                    <td className="border-b border-gray-200 px-4 py-3">{user.name}</td>
                    <td className="border-b border-gray-200 px-4 py-3">{user.email}</td>
                    <td className="border-b border-gray-200 px-4 py-3">{user.address}</td>
                    <td className="border-b border-gray-200 px-4 py-3">{user.role}</td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td className="px-4 py-3 text-gray-600" colSpan={4}>No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export { AdminUsersPage };
