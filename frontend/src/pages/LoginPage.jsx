import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, setUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!authLoading && user) {
      navigate("/", { replace: true });
    }
  }, [authLoading, navigate, user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    const email = form.email.trim();

    if (!email) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email";
    }

    if (!form.password) {
      nextErrors.password = "Password is required";
    }

    setErrors(nextErrors);
    setError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.toLowerCase(),
        password: form.password,
      });
      setUser(response.data.data);
      navigate("/", { replace: true });
    } catch (err) {
      const serverErrors = err.response?.data?.errors || [];
      const fieldErrors = {};

      serverErrors.forEach((item) => {
        if (!fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message;
        }
      });

      setErrors(fieldErrors);
      setError(err.response?.data?.message || "Could not log in");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <p className="p-4 text-sm text-gray-700">Loading...</p>;
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-8 text-gray-800">
      <p className="mb-3 text-base font-bold">Store Ratings</p>
      <section className="rounded border border-gray-300 bg-white p-4">
        <h1 className="mb-4 text-2xl font-semibold">Login</h1>
        {location.state?.message && (
          <p className="mb-4 text-sm text-gray-700">{location.state.message}</p>
        )}
        {error && <p className="mb-4 text-sm text-red-700">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              id="email"
              name="email"
              onChange={handleChange}
              type="email"
              value={form.email}
            />
            {errors.email && <p className="mt-1 text-sm text-red-700">{errors.email}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="password">Password</label>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              id="password"
              name="password"
              onChange={handleChange}
              type="password"
              value={form.password}
            />
            {errors.password && <p className="mt-1 text-sm text-red-700">{errors.password}</p>}
          </div>
          <button
            className="rounded border border-blue-700 bg-blue-700 px-4 py-2 text-sm text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:border-blue-400 disabled:bg-blue-400"
            disabled={loading}
            type="submit"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="mt-5 text-sm">
          Need an account? <Link className="text-blue-700 underline" to="/signup">Sign up</Link>
        </p>
      </section>
    </main>
  );
};

export { LoginPage };
