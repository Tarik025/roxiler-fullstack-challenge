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
      <h1 className="mb-5 text-xl font-semibold">User details</h1>
      {loading && <p className="text-sm">Loading...</p>}
      {error && <p className="text-sm text-red-700">{error}</p>}
      {user && !loading && (
        <dl className="max-w-xl divide-y divide-gray-200 border-y border-gray-200 text-sm">
          <div className="grid grid-cols-3 gap-4 py-3">
            <dt className="text-gray-600">Name</dt>
            <dd className="col-span-2">{user.name}</dd>
          </div>
          <div className="grid grid-cols-3 gap-4 py-3">
            <dt className="text-gray-600">Email</dt>
            <dd className="col-span-2 break-all">{user.email}</dd>
          </div>
          <div className="grid grid-cols-3 gap-4 py-3">
            <dt className="text-gray-600">Address</dt>
            <dd className="col-span-2">{user.address}</dd>
          </div>
          <div className="grid grid-cols-3 gap-4 py-3">
            <dt className="text-gray-600">Role</dt>
            <dd className="col-span-2">{user.role}</dd>
          </div>
          {user.role === "OWNER" && (
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-gray-600">Average rating</dt>
              <dd className="col-span-2">
                {user.rating === null ? "No ratings yet" : Number(user.rating).toFixed(1)}
              </dd>
            </div>
          )}
        </dl>
      )}
    </section>
  );
};

export { UserDetailsPage };
