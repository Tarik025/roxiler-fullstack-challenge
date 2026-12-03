import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

let refreshRequest = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const requestUrl = request?.url || "";
    const isAuthRequest = ["/auth/login", "/auth/refresh", "/auth/me"].some((path) =>
      requestUrl.includes(path)
    );

    if (error.response?.status !== 401 || !request || request._retry || isAuthRequest) {
      return Promise.reject(error);
    }

    request._retry = true;

    try {
      if (!refreshRequest) {
        refreshRequest = api.post("/auth/refresh").finally(() => {
          refreshRequest = null;
        });
      }

      await refreshRequest;
      return api(request);
    } catch (refreshError) {
      window.dispatchEvent(new Event("auth:session-expired"));
      window.location.assign("/login");
      return Promise.reject(refreshError);
    }
  }
);

export { api };
