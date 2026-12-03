import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const ChangePasswordPage = () => {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!form.currentPassword) {
      nextErrors.currentPassword = "Current password is required";
    }

    if (!form.newPassword) {
      nextErrors.newPassword = "Password is required";
    } else if (form.newPassword.length < 8 || form.newPassword.length > 16) {
      nextErrors.newPassword = "Password must be 8 to 16 characters";
    } else if (!/[A-Z]/.test(form.newPassword)) {
      nextErrors.newPassword = "Password must include an uppercase letter";
    } else if (!/[^A-Za-z0-9]/.test(form.newPassword)) {
      nextErrors.newPassword = "Password must include a special character";
    } else if (form.newPassword === form.currentPassword) {
      nextErrors.newPassword = "New password must be different from current password";
    }

    setErrors(nextErrors);
    setError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const response = await api.patch("/auth/change-password", form);
      setUser(null);
      navigate("/login", {
        replace: true,
        state: { message: response.data.message },
      });
    } catch (err) {
      const serverErrors = err.response?.data?.errors || [];
      const fieldErrors = {};

      serverErrors.forEach((item) => {
        if (!fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message;
        }
      });

      setErrors(fieldErrors);
      setError(err.response?.data?.message || "Could not change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-sm">
      <h1 className="mb-1 text-2xl font-semibold text-gray-800">Change password</h1>
      <p className="mb-4 text-sm text-gray-600">Enter your current password and choose a new one.</p>
      <div className="rounded border border-gray-300 bg-white p-4">
        {error && <p className="mb-4 text-sm text-red-700">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="currentPassword">Current password</label>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              id="currentPassword"
              name="currentPassword"
              onChange={handleChange}
              type="password"
              value={form.currentPassword}
            />
            {errors.currentPassword && <p className="mt-1 text-sm text-red-700">{errors.currentPassword}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="newPassword">New password</label>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              id="newPassword"
              name="newPassword"
              onChange={handleChange}
              type="password"
              value={form.newPassword}
            />
            {errors.newPassword && <p className="mt-1 text-sm text-red-700">{errors.newPassword}</p>}
          </div>
          <button className="rounded border border-blue-700 bg-blue-700 px-4 py-2 text-sm text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:border-blue-400 disabled:bg-blue-400" disabled={loading} type="submit">
            {loading ? "Saving..." : "Change password"}
          </button>
        </form>
      </div>
    </section>
  );
};

export { ChangePasswordPage };
