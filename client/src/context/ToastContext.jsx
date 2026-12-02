import { createContext, useContext, useMemo, useCallback } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { notify, TOAST_CONTAINER_CONFIG } from "../utils/notify";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const addToast = useCallback((message, type = "info", options) => {
        const handler = notify[type] || notify.info;
        return handler(message, options);
    }, []);

    const toastApi = useMemo(
        () => ({
            success: notify.success,
            error: notify.error,
            warning: notify.warning,
            info: notify.info,
            apiError: notify.apiError,
            dismiss: notify.dismiss,
            addToast,
        }),
        [addToast]
    );

    return (
        <ToastContext.Provider value={toastApi}>
            {children}
            <ToastContainer {...TOAST_CONTAINER_CONFIG} />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used within ToastProvider");
    return ctx;
}

export default ToastContext;
