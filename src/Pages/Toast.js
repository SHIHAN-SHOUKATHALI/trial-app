/**
 * ToastContainer — a global toast notification system.
 *
 * Usage:
 *   import { useToast, ToastContainer } from "./Toast";
 *   const toast = useToast();
 *   toast.show("Message sent!", "success");   // "success" | "error" | "info"
 *
 * Mount <ToastContainer /> once in App.js (inside the Router).
 * Use the useToast() hook anywhere to fire toasts.
 */

import { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Info, X } from "lucide-react";

/* ── Context ─────────────────────────────────────────────────────────────────── */
const ToastCtx = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const show = useCallback((message, type = "info", duration = 3200) => {
        const id = Date.now() + Math.random();
        setToasts((t) => [...t, { id, message, type }]);
        setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), duration);
    }, []);

    const dismiss = (id) => setToasts((t) => t.filter((x) => x.id !== id));

    return (
        <ToastCtx.Provider value={{ show }}>
            {children}
            <ToastContainer toasts={toasts} onDismiss={dismiss} />
        </ToastCtx.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastCtx);
    if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
    return ctx;
}

/* ── Icons per type ──────────────────────────────────────────────────────────── */
const icons = {
    success: <CheckCircle size={18} style={{ color: "#4ade80" }} />,
    error: <XCircle size={18} style={{ color: "#f87171" }} />,
    info: <Info size={18} style={{ color: "#60a5fa" }} />,
};

const borders = {
    success: "rgba(74,222,128,0.4)",
    error: "rgba(248,113,113,0.4)",
    info: "rgba(96,165,250,0.4)",
};

/* ── Toast Container ─────────────────────────────────────────────────────────── */
function ToastContainer({ toasts, onDismiss }) {
    return (
        <div
            style={{
                position: "fixed",
                top: 20,
                right: 20,
                zIndex: 9999,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                pointerEvents: "none",
            }}
        >
            <AnimatePresence>
                {toasts.map((toast) => (
                    <motion.div
                        key={toast.id}
                        initial={{ opacity: 0, x: 60, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 60, scale: 0.88 }}
                        transition={{ type: "spring", stiffness: 300, damping: 24 }}
                        style={{
                            pointerEvents: "all",
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "10px 14px",
                            borderRadius: 10,
                            background: "rgba(20,20,24,0.92)",
                            backdropFilter: "blur(14px)",
                            border: `1px solid ${borders[toast.type] || borders.info}`,
                            boxShadow: "0 8px 30px rgba(0,0,0,0.45)",
                            minWidth: 240,
                            maxWidth: 340,
                            color: "#fff",
                            fontSize: 13,
                            fontWeight: 500,
                        }}
                    >
                        {icons[toast.type] || icons.info}
                        <span style={{ flex: 1 }}>{toast.message}</span>
                        <motion.button
                            whileHover={{ rotate: 90, scale: 1.1 }}
                            whileTap={{ scale: 0.85 }}
                            onClick={() => onDismiss(toast.id)}
                            style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 0 }}
                        >
                            <X size={14} />
                        </motion.button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
