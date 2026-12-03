import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";

const SignupPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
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

    setErrors(nextErrors);
    setError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/signup", {
        name,
        email: email.toLowerCase(),
        address,
        password: form.password,
      });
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
      setError(err.response?.data?.message || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-sm px-4 py-8 text-gray-800">
      <p className="mb-3 text-base font-bold">Store Ratings</p>
      <section className="rounded border border-gray-300 bg-white p-4">
        <h1 className="mb-4 text-2xl font-semibold">Sign up</h1>
        {error && <p className="mb-4 text-sm text-red-700">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="name">Name</label>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              id="name"
              maxLength={60}
              name="name"
              onChange={handleChange}
              value={form.name}
            />
            {errors.name && <p className="mt-1 text-sm text-red-700">{errors.name}</p>}
          </div>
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
            <label className="mb-1 block text-sm font-medium" htmlFor="address">Address</label>
            <textarea
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              id="address"
              maxLength={400}
              name="address"
              onChange={handleChange}
              rows={3}
              value={form.address}
            />
            {errors.address && <p className="mt-1 text-sm text-red-700">{errors.address}</p>}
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
            {loading ? "Signing up..." : "Sign up"}
          </button>
        </form>
        <p className="mt-5 text-sm">
          Already have an account? <Link className="text-blue-700 underline" to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
};

export { SignupPage };
