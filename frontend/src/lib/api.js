import axios from "axios";
import { tokenStore } from "./token";

export const AUTH_EXPIRED_EVENT = "socialize:auth-expired";

/** One error type for the whole UI, so every screen can show friendly messages. */
export class ApiError extends Error {
  constructor(message, { status = 0, errors = [] } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
  /** field -> message map for forms */
  get fields() {
    return Object.fromEntries((this.errors || []).map((e) => [e.field, e.message]));
  }
}

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_BACKEND_API || "http://localhost:5001"}/api`,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data?.data ?? res.data,
  (error) => {
    if (!error.response) {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      return Promise.reject(
        new ApiError(offline ? "You're offline. Check your connection." : "Can't reach the server. Try again in a moment.")
      );
    }
    const { status, data } = error.response;
    // The token is only "expired" if we actually sent one.
    if (status === 401 && tokenStore.get() && typeof window !== "undefined") {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    const message = data?.message || data?.error || (status >= 500 ? "Something broke on our side." : "Request failed.");
    return Promise.reject(new ApiError(message, { status, errors: data?.errors }));
  }
);

export default api;

/** Build a FormData from a plain object, skipping empty values. */
export function toFormData(obj) {
  const fd = new FormData();
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    fd.append(k, typeof v === "object" && !(v instanceof Blob) ? JSON.stringify(v) : v);
  });
  return fd;
}
