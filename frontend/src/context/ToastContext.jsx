import { createContext, useContext, useState, useCallback } from "react";
import {
    FaCheckCircle,
    FaExclamationCircle,
    FaInfoCircle,
    FaExclamationTriangle,
    FaTimes
} from "react-icons/fa";
import "./Toast.css";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const [confirmState, setConfirmState] = useState({
        isOpen: false,
        title: "",
        message: "",
        confirmText: "Confirm",
        cancelText: "Cancel",
        danger: false,
        resolve: null
    });

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback((message, type = "info", title = "", duration = 4000) => {
        const id = Math.random().toString(36).substring(2, 9);
        const defaultTitles = {
            success: "Success",
            error: "Error",
            warning: "Warning",
            info: "Notification"
        };

        const toastItem = {
            id,
            type,
            title: title || defaultTitles[type] || "Notice",
            message
        };

        setToasts((prev) => [...prev, toastItem]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }

        return id;
    }, [removeToast]);

    const toast = {
        success: (msg, title) => showToast(msg, "success", title),
        error: (msg, title) => showToast(msg, "error", title),
        warning: (msg, title) => showToast(msg, "warning", title),
        info: (msg, title) => showToast(msg, "info", title)
    };

    const confirm = useCallback(({
        title = "Confirm Action",
        message = "Are you sure you want to proceed?",
        confirmText = "Confirm",
        cancelText = "Cancel",
        danger = false
    }) => {
        return new Promise((resolve) => {
            setConfirmState({
                isOpen: true,
                title,
                message,
                confirmText,
                cancelText,
                danger,
                resolve
            });
        });
    }, []);

    const handleConfirm = () => {
        if (confirmState.resolve) confirmState.resolve(true);
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
    };

    const handleCancel = () => {
        if (confirmState.resolve) confirmState.resolve(false);
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
    };

    const renderIcon = (type) => {
        switch (type) {
            case "success": return <FaCheckCircle className="toast-icon" />;
            case "error": return <FaExclamationCircle className="toast-icon" />;
            case "warning": return <FaExclamationTriangle className="toast-icon" />;
            default: return <FaInfoCircle className="toast-icon" />;
        }
    };

    return (
        <ToastContext.Provider value={{ showToast, toast, confirm }}>
            {children}

            {/* Floating Toast Notification Container */}
            <div className="toast-container" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast-item ${t.type}`} role="alert">
                        {renderIcon(t.type)}
                        <div className="toast-body">
                            <h5 className="toast-title">{t.title}</h5>
                            <p className="toast-message">{t.message}</p>
                        </div>
                        <button
                            className="toast-close-btn"
                            onClick={() => removeToast(t.id)}
                            aria-label="Dismiss notification"
                        >
                            <FaTimes />
                        </button>
                    </div>
                ))}
            </div>

            {/* Modern Confirm Modal */}
            {confirmState.isOpen && (
                <div className="confirm-modal-overlay">
                    <div className="confirm-modal-box">
                        <h3>{confirmState.title}</h3>
                        <p>{confirmState.message}</p>
                        <div className="confirm-modal-actions">
                            <button className="confirm-btn-cancel" onClick={handleCancel}>
                                {confirmState.cancelText}
                            </button>
                            <button
                                className={`confirm-btn-proceed ${confirmState.danger ? "danger" : ""}`}
                                onClick={handleConfirm}
                            >
                                {confirmState.confirmText}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
}
