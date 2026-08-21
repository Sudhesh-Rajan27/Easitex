import axios from "axios";

const rawUrl = import.meta.env.VITE_API_URL || "/api";
const API_BASE_URL = rawUrl.startsWith("http") && !rawUrl.replace(/\/$/, "").endsWith("/api")
  ? `${rawUrl.replace(/\/$/, "")}/api`
  : rawUrl;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach Authorization Bearer token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("easitex_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global Error Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("easitex_token");
    }
    return Promise.reject(error);
  }
);
