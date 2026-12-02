import { toast, Slide } from "react-toastify";

export const TOAST_CONTAINER_CONFIG = {
    position: "top-right",
    autoClose: 3500,
    hideProgressBar: false,
    newestOnTop: true,
    closeOnClick: true,
    rtl: false,
    pauseOnFocusLoss: true,
    draggable: true,
    pauseOnHover: true,
    theme: "light",
    transition: Slide,
    limit: 4,
};

const getToastOptions = (type, message, options = {}) => ({
    toastId: options.toastId || `${type}:${message}`,
    ...options,
});

/**
 * Safely extract a clean, user-friendly error message from an Axios/API error.
 * Never exposes internal stack traces or sensitive details.
 */
export function getApiErrorMessage(err, fallback = "An unexpected error occurred. Please try again.") {
    if (!err) return fallback;

    if (!err.response) {
        if (err.code === "ECONNABORTED") {
            return "Request timed out. Please try again.";
        }
        return "Network error: Unable to connect to the server. Please check your connection.";
    }

    const { status, data } = err.response;

    if (status >= 500) {
        return "A server error occurred. Please try again later.";
    }

    if (Array.isArray(data?.errors) && data.errors.length > 0) {
        const validationMessages = data.errors
            .map((item) => item?.message)
            .filter((msg) => typeof msg === "string" && msg.trim().length > 0);
        if (validationMessages.length > 0) {
            return validationMessages.join(". ");
        }
    }

    if (typeof data?.message === "string" && data.message.trim()) {
        const msg = data.message.trim();
        // Guard against accidental stack trace leakage
        if (!msg.includes(" at ") && !msg.includes("Error:")) {
            return msg;
        }
    }

    if (status === 401) return "Authentication required. Please sign in.";
    if (status === 403) return "Access denied. You do not have permission for this action.";
    if (status === 404) return "The requested resource was not found.";
    if (status === 409) return "This record already exists.";

    return fallback;
}

export const notify = {
    success(message, options) {
        if (!message) return;
        return toast.success(message, getToastOptions("success", message, options));
    },

    error(message, options) {
        if (!message) return;
        return toast.error(message, getToastOptions("error", message, options));
    },

    warning(message, options) {
        if (!message) return;
        return toast.warning(message, getToastOptions("warning", message, options));
    },

    info(message, options) {
        if (!message) return;
        return toast.info(message, getToastOptions("info", message, options));
    },

    /**
     * Displays an API error toast unless the Axios interceptor has already
     * displayed a global notification for this error (network, 401, 403, 5xx).
     */
    apiError(err, fallback = "Operation failed. Please try again.", toastId) {
        if (err?._handledByInterceptor) return;
        const message = getApiErrorMessage(err, fallback);
        return notify.error(message, toastId ? { toastId } : undefined);
    },

    dismiss(toastId) {
        toast.dismiss(toastId);
    },
};

export default notify;
