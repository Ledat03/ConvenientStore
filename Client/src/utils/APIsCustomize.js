import axios from "axios";

const config = {
  baseURL: import.meta.env.VITE_BACKEND_API,
  withCredentials: true,
};

const APIsCustomize = axios.create(config);
const AuthAPI = axios.create(config);
let refreshPromise = null;
AuthAPI.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("accessToken");

    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    } else {
      delete config.headers["Authorization"];
    }

    config._sentAccessToken = accessToken;

    return config;
  },
  (error) => Promise.reject(error),
);

APIsCustomize.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);
const refreshAccessToken = () => {
  if (refreshPromise) {
    return refreshPromise;
  }
  const currentUser = localStorage.getItem("user");
  const oldAccessToken = localStorage.getItem("accessToken");
  const isSameSession = () =>
    localStorage.getItem("user") === currentUser &&
    localStorage.getItem("accessToken") === oldAccessToken;
  refreshPromise = APIsCustomize.post("api/check/auth/refresh")
    .then((response) => {
      const newAccessToken = response.data?.accessToken;
      if (!newAccessToken) {
        throw new Error("Access Token is missing");
      }
      if (!isSameSession()) {
        throw new Error("Session has changed");
      }
      localStorage.setItem("accessToken", newAccessToken);
      return newAccessToken;
    })
    .catch((refreshError) => {
      const status = refreshError.response?.status;
      const invalidSession =
        status === 401 ||
        (status === 403 && refreshError.response?.data === "Unauthenticated");
      if (invalidSession && isSameSession()) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        window.location.href = "/authenticate";
      }
      return Promise.reject(refreshError);
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

AuthAPI.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;
    if (status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }
    const user = localStorage.getItem("user");
    if (!user || originalRequest._retry) {
      return Promise.reject(error);
    }
    originalRequest._retry = true;
    const currentAccessToken = localStorage.getItem("accessToken");
    if (
      currentAccessToken &&
      currentAccessToken !== originalRequest._sentAccessToken
    ) {
      return AuthAPI.request(originalRequest);
    }
    try {
      const newAccessToken = await refreshAccessToken();
      if (
        localStorage.getItem("user") !== user ||
        localStorage.getItem("accessToken") !== newAccessToken
      ) {
        return Promise.reject(new Error("Session has changed"));
      }
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
    return AuthAPI.request(originalRequest);
  },
);

export { APIsCustomize, AuthAPI };
