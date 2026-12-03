import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";

const UserDetailsPage = () => {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`/admin/users/${userId}`);
        setUser(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load user details");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [userId]);

  return (
    <section>
      <p className="mb-4 text-sm">
        <Link className="text-blue-700 underline" to="/admin/users">Back to users</Link>
      </p>
      <h1 className="mb-1 text-2xl font-semibold text-gray-800">User details</h1>
      <p className="mb-4 text-sm text-gray-600">Account information.</p>
      {loading && <div className="max-w-xl rounded border border-gray-300 bg-white p-4 text-sm text-gray-600">Loading...</div>}
      {error && <div className="max-w-xl rounded border border-gray-300 bg-white p-4 text-sm text-red-700">{error}</div>}
      {user && !loading && (
        <dl className="max-w-xl divide-y divide-gray-200 rounded border border-gray-300 bg-white p-4 text-sm">
          <div className="grid grid-cols-3 gap-4 py-3 first:pt-0 last:pb-0">
            <dt className="text-gray-600">Name</dt>
            <dd className="col-span-2">{user.name}</dd>
          </div>
          <div className="grid grid-cols-3 gap-4 py-3 first:pt-0 last:pb-0">
            <dt className="text-gray-600">Email</dt>
            <dd className="col-span-2 break-all">{user.email}</dd>
          </div>
          <div className="grid grid-cols-3 gap-4 py-3 first:pt-0 last:pb-0">
            <dt className="text-gray-600">Address</dt>
            <dd className="col-span-2">{user.address}</dd>
          </div>
          <div className="grid grid-cols-3 gap-4 py-3 first:pt-0 last:pb-0">
            <dt className="text-gray-600">Role</dt>
            <dd className="col-span-2">{user.role}</dd>
          </div>
          {user.role === "OWNER" && (
            <div className="grid grid-cols-3 gap-4 py-3 first:pt-0 last:pb-0">
              <dt className="text-gray-600">Average rating</dt>
              <dd className={`col-span-2 ${user.rating === null ? "text-gray-600" : Number(user.rating) >= 4 ? "text-green-700" : Number(user.rating) >= 3 ? "text-amber-700" : "text-red-700"}`}>
                {user.rating === null ? "No ratings yet" : `${Number(user.rating).toFixed(1)} / 5`}
              </dd>
            </div>
          )}
        </dl>
      )}
    </section>
  );
};

export { UserDetailsPage };
