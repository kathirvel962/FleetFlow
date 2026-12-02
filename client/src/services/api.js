import axios from "axios";
import { notify } from "../utils/notify";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Request Interceptor — attach JWT automatically
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor — handle network, auth (401/403), and server (5xx) errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }

        // Network failure / server unreachable
        if (!error.response) {
            notify.error(
                "Network error: Unable to reach the server. Please check your connection.",
                { toastId: "network-error" }
            );
            error._handledByInterceptor = true;
            return Promise.reject(error);
        }

        const { status, data } = error.response;
        const requestUrl = error.config?.url || "";
        const isAuthEndpoint =
            requestUrl.includes("/auth/login") || requestUrl.includes("/auth/register");

        // 401 Session Expiration (exclude login/register invalid-credential responses)
        if (status === 401 && !isAuthEndpoint) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.dispatchEvent(new CustomEvent("fleetflow:session-expired"));
            notify.warning(
                "Your session has expired. Please sign in again.",
                { toastId: "session-expired" }
            );
            error._handledByInterceptor = true;
            return Promise.reject(error);
        }

        // 403 Unauthorized / Role restriction
        if (status === 403) {
            notify.error(
                data?.message || "Access denied. You do not have permission to perform this action.",
                { toastId: "forbidden-error" }
            );
            error._handledByInterceptor = true;
            return Promise.reject(error);
        }

        // 5xx Server Errors
        if (status >= 500) {
            notify.error(
                "A server error occurred. Please try again later.",
                { toastId: "server-error" }
            );
            error._handledByInterceptor = true;
            return Promise.reject(error);
        }

        return Promise.reject(error);
    }
);

export default api;
